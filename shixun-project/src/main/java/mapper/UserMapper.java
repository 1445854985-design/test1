package mapper;

import pojo.User;

import java.util.List;

public interface UserMapper {
    List<User> queryUserAll();

    List<User> queryByRole(int role);
}