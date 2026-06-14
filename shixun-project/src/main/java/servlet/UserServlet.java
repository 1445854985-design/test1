package servlet;

import com.alibaba.fastjson.JSON;
import pojo.User;
import service.UserService;
import service.UserServiceImpl;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/user/*")
public class UserServlet extends HttpServlet {

    private final UserService userService = new UserServiceImpl();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json;charset=UTF-8");
        PrintWriter out = resp.getWriter();

        Map<String, Object> result = new HashMap<>();
        try {
            String roleParam = req.getParameter("role");
            List<User> list;

            if (roleParam != null && !roleParam.isEmpty()) {
                int role = Integer.parseInt(roleParam);
                list = userService.queryByRole(role);
            } else {
                list = userService.queryAll();
            }

            result.put("success", true);
            result.put("data", list);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", e.getMessage());
            e.printStackTrace();
        }

        out.print(JSON.toJSONString(result));
        out.flush();
    }
}