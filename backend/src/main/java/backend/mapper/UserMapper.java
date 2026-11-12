package backend.mapper;

import backend.dto.UserResponseDto;
import backend.entity.UserEntity;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {

    UserResponseDto toResponse(UserEntity entity);
}
