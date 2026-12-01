package backend.service;

import backend.exception.ApiException;
import backend.exception.ErrorCode;
import org.springframework.data.domain.Sort;

import java.util.Set;

final class SortValidator {

    private SortValidator() {
    }

    static void requireSortable(Sort sort, Set<String> sortableProperties) {
        boolean unsupported = sort.stream()
                .anyMatch(order -> !sortableProperties.contains(order.getProperty()));
        if (unsupported) {
            throw new ApiException(ErrorCode.INVALID_SORT_PROPERTY);
        }
    }
}
