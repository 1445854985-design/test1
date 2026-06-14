package pojo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Data
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class User {
    private int id;
    private String no;
    private String name;
    private String phone;
    private String password;
    private String address;
    private int role;
    private int status;
    private String createTime;
}