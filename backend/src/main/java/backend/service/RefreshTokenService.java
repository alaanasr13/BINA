package backend.service;

import backend.entity.RefreshTokenEntity;
import backend.entity.UserEntity;
import backend.repository.RefreshTokenRepository;
import backend.exception.InvalidRefreshTokenException;
import backend.security.JwtProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final int TOKEN_BYTES = 32;

    private final RefreshTokenRepository repository;
    private final JwtProperties properties;
    private final Clock clock;
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public String issue(UserEntity user) {
        String rawToken = generateRawToken();
        LocalDateTime now = now();
        repository.save(new RefreshTokenEntity(user, hash(rawToken), now, now.plus(properties.getRefreshTokenTtl())));
        return rawToken;
    }

    @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
    public UserEntity consume(String rawToken) {
        RefreshTokenEntity token = repository.findByTokenHash(hash(rawToken))
                .orElseThrow(InvalidRefreshTokenException::new);
        LocalDateTime now = now();

        if (token.isRevoked()) {
            repository.revokeAllActiveForUser(token.getUser().getId(), now);
            throw new InvalidRefreshTokenException();
        }
        if (token.isExpiredAt(now)) {
            throw new InvalidRefreshTokenException();
        }

        token.revoke(now);
        return token.getUser();
    }

    @Transactional
    public void revoke(String rawToken) {
        repository.findByTokenHash(hash(rawToken))
                .ifPresent(token -> token.revoke(now()));
    }

    private String generateRawToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private LocalDateTime now() {
        return LocalDateTime.now(clock);
    }

    private static String hash(String rawToken) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
