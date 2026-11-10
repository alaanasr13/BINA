package backend.security;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.time.Instant;

@Getter
@RequiredArgsConstructor
public class AccessToken {

    private final String value;
    private final Instant expiresAt;
}
