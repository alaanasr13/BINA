package backend.service;

import backend.enums.DrawingFormat;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.util.unit.DataSize;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import javax.xml.XMLConstants;
import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamException;
import javax.xml.stream.XMLStreamReader;

@Service
public class DrawingValidationService {


    private static final Set<String> DWG_SIGNATURES = Set.of(
            "AC1009",
            "AC1012",
            "AC1014",
            "AC1015",
            "AC1018",
            "AC1021",
            "AC1024",
            "AC1027",
            "AC1032"
    );


    private final long maxFileSize;

    public DrawingValidationService(
            @Value("${spring.servlet.multipart.max-file-size}")
            String maxFileSize) {
        this.maxFileSize = DataSize.parse(maxFileSize).toBytes();
    }

    public DrawingFormat validate(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File is empty"
            );
        }

        if (file.getSize() > maxFileSize) {
            throw new ResponseStatusException(
                    HttpStatusCode.valueOf(413),
                    "File exceeds maximum allowed size"
            );
        }

        String filename = file.getOriginalFilename();

        if (filename == null || filename.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File name is required"
            );
        }

        int dotIndex = filename.lastIndexOf('.');

        if (dotIndex <= 0 || dotIndex == filename.length() - 1) {
            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "File extension is required"
            );
        }

        String extension = filename.substring(dotIndex + 1)
                .toUpperCase(Locale.ROOT);


        DrawingFormat format;

        try {
            format = DrawingFormat.valueOf(extension);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Unsupported file format"
            );
        }

        if (format == DrawingFormat.PDF) {
            validatePdf(file);
        } else if (format == DrawingFormat.DWG) {
            validateDwg(file);
        } else if (format == DrawingFormat.DXF) {
            validateDxf(file);
        } else if (format == DrawingFormat.SVG) {
            validateSvg(file);
        }

        return format;
    }














    private void validatePdf(MultipartFile file) {

        try {
            Path tempFile = Files.createTempFile("bina-", ".pdf");

            try {
                file.transferTo(tempFile);

                try (PDDocument document =
                             Loader.loadPDF(tempFile.toFile())) {

                    if (document.isEncrypted()) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Encrypted PDF files are not allowed"
                        );
                    }

                    if (document.getNumberOfPages() != 1) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "PDF must contain exactly one page"
                        );
                    }

                } catch (IOException e) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid or unreadable PDF file"
                    );
                }

            } finally {
                Files.deleteIfExists(tempFile);
            }

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to validate PDF file"
            );
        }
    }



    private void validateDwg(MultipartFile file) {

        try (InputStream inputStream = file.getInputStream()) {

            byte[] header = inputStream.readNBytes(6);

            String signature = new String(
                    header,
                    StandardCharsets.US_ASCII
            );

            if (!DWG_SIGNATURES.contains(signature)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid or unsupported DWG file"
                );
            }

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read DWG file"
            );
        }
    }


    private void validateDxf(MultipartFile file) {

        try (InputStream inputStream = file.getInputStream()) {

            String header = new String(
                    inputStream.readNBytes(65536),
                    StandardCharsets.UTF_8
            );

            if (header.startsWith("AutoCAD Binary DXF\r\n\032\000")) {
                return;
            }

            if (header.startsWith("\uFEFF")) {
                header = header.substring(1);
            }

            String[] lines = header.split("\\R");

            for (int i = 0; i + 1 < lines.length; i += 2) {

                String code = lines[i].trim();

                if ("999".equals(code)) {
                    continue;
                }

                if ("0".equals(code)
                        && "SECTION".equals(lines[i + 1].trim())) {
                    return;
                }

                break;
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid DXF file"
            );

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read DXF file"
            );
        }
    }



    private void validateSvg(MultipartFile file) {

        XMLInputFactory factory = XMLInputFactory.newDefaultFactory();

        factory.setProperty(
                XMLInputFactory.SUPPORT_DTD, false
        );

        factory.setProperty(
                XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false
        );

        factory.setProperty(
                XMLConstants.ACCESS_EXTERNAL_DTD, ""
        );

        try (InputStream inputStream = file.getInputStream()) {

            XMLStreamReader reader =
                    factory.createXMLStreamReader(inputStream);

            try {
                boolean rootFound = false;

                while (reader.hasNext()) {

                    int event = reader.next();

                    if (event == XMLStreamConstants.DTD) {
                        throw new XMLStreamException("DTD is not allowed");
                    }

                    if (event == XMLStreamConstants.START_ELEMENT
                            && !rootFound) {

                        if (!"svg".equals(reader.getLocalName())
                                || !"http://www.w3.org/2000/svg"
                                .equals(reader.getNamespaceURI())) {

                            throw new XMLStreamException("Invalid SVG root");
                        }

                        rootFound = true;
                    }
                }

                if (!rootFound) {
                    throw new XMLStreamException("Missing SVG root");
                }

            } finally {
                reader.close();
            }

        } catch (XMLStreamException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid SVG file"
            );
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read SVG file"
            );
        }
    }
}