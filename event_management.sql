CREATE DATABASE event_management;
use event_management
CREATE TABLE error_dictionary (
  id int(11) NOT NULL AUTO_INCREMENT,
  error_code varchar(100) NOT NULL COMMENT '错误码',
  error_message varchar(500) NOT NULL COMMENT '错误描述',
  solution varchar(500) DEFAULT NULL COMMENT '解决方案',
  http_status int(11) DEFAULT 400 COMMENT 'HTTP状态码',
  PRIMARY KEY (id),
  UNIQUE KEY error_code (error_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COMMENT='错误字典表';

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    phone VARCHAR(20) NOT NULL COMMENT '手机号'
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COMMENT='用户表';
-- 一条测试
DROP TABLE users;

INSERT INTO error_dictionary (error_code, error_message, solution, http_status) VALUES
-- 用户注册相关错误
('REGISTER_001', '用户名不能为空', '请输入有效的用户名，用户名可以包含字母和数字', 400),
('REGISTER_002', '密码不能为空', '请输入密码，密码可以包含字母和数字', 400),
('REGISTER_003', '手机号不能为空', '请输入有效的手机号码', 400),
('REGISTER_004', '用户名已存在', '该用户名已被注册，请选择其他用户名', 409),
('REGISTER_005', '手机号已被注册', '该手机号已被注册，请使用其他手机号或尝试登录', 409),
('REGISTER_006', '用户名格式错误', '用户名只能包含字母和数字，不能包含特殊字符', 400),
('REGISTER_007', '密码格式错误', '密码只能包含字母和数字，不能包含特殊字符', 400),
('REGISTER_008', '手机号格式错误', '请输入11位有效的手机号码', 400),

-- 用户登录相关错误
('LOGIN_001', '用户名或密码错误', '请检查输入的用户名和密码是否正确', 401),
('LOGIN_002', '用户不存在', '该用户名未注册，请先注册账户', 404),
('LOGIN_003', '密码错误', '输入的密码不正确，请重新输入', 401),
('LOGIN_004', '账户已被锁定', '账户因多次登录失败已被锁定，请联系管理员', 423),
('LOGIN_005', '登录次数过多', '短时间内登录尝试次数过多，请5分钟后再试', 429),

-- 系统通用错误
('SYSTEM_001', '系统内部错误', '服务器遇到未知错误，请稍后重试', 500),
('SYSTEM_002', '数据库连接失败', '系统暂时不可用，请稍后重试', 500),
('SYSTEM_003', '请求参数错误', '请检查请求参数格式是否正确', 400),
('SYSTEM_004', '权限不足', '您没有执行该操作的权限', 403),
('SYSTEM_005', '资源未找到', '请求的资源不存在', 404);

select * from users;