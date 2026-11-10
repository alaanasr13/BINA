package backend.service;

import backend.dto.AuthResponseDto;
import backend.dto.LoginRequestDto;
import backend.dto.RegisterRequestDto;
import backend.dto.UserResponseDto;
import backend.entity.UserEntity;
import backend.mapper.UserMapper;
import backend.repository.UserRepository;
import backend.security.AccessToken;
import backend.security.InvalidRefreshTokenException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String TOKEN_TYPE = "Bearer";

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    @Transactional
    public UserResponseDto register(RegisterRequestDto request) {
        String email = UserEntity.normalizeEmail(request.getEmail());
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        UserEntity user = new UserEntity();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    public AuthResponseDto login(LoginRequestDto request) {
        String email = UserEntity.normalizeEmail(request.getEmail());
        authenticate(email, request.getPassword());

        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(AuthService::invalidCredentials);
        return issueTokens(user);
    }

    @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
    public AuthResponseDto refresh(String refreshToken) {
        UserEntity user = refreshTokenService.consume(refreshToken);
        if (!user.isEnabled()) {
            throw invalidCredentials();
        }
        return issueTokens(user);
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokenService.revoke(refreshToken);
    }

    private void authenticate(String email, String password) {
        try {
            authenticationManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, password));
        } catch (AuthenticationException e) {
            throw invalidCredentials();
        }
    }

    private AuthResponseDto issueTokens(UserEntity user) {
        AccessToken accessToken = jwtService.issue(user);
        String refreshToken = refreshTokenService.issue(user);
        return new AuthResponseDto(accessToken.getValue(), refreshToken, TOKEN_TYPE, accessToken.getExpiresAt());
    }

    private static ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }
}
