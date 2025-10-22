const express = require('express');
const db = require('../DB/index');
const ErrorHandler = require('../Utils/errorHandler');
const jwt = require('jsonwebtoken');
const expressjwt = require('express-jwt');
const bcrypt = require('bcrypt');
const secretKey = 'secretkey';

const router = express.Router();
router.use(expressjwt.expressjwt({
    secret: secretKey,
    algorithms: ['HS256'],
    credentialsRequired: false
}).unless({
    path: ['/login', '/register', '/']
}))
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    // 参数验证
    if (!username || !password) {
        const errorCode = !username ? 'REGISTER_001' : 'REGISTER_002';
        ErrorHandler.createErrorResponse(errorCode, null, (err, errorResult) => {
            res.status(errorResult.statusCode).json(errorResult.response);
        });
        return;
    }

    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err) {
            console.error('登录失败：' + err.message);
            ErrorHandler.createErrorResponse('SYSTEM_001', { databaseError: err.message }, (err, errorResult) => {
                res.status(errorResult.statusCode).json(errorResult.response);
            });
            return;
        }

        if (results.length === 0) {
            // 用户不存在
            ErrorHandler.createErrorResponse('LOGIN_002', { username }, (err, errorResult) => {
                res.status(errorResult.statusCode).json(errorResult.response);
            });
            return;
        }
        const user = results[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            // 密码错误
            ErrorHandler.createErrorResponse('LOGIN_003', null, (err, errorResult) => {
                res.status(errorResult.statusCode).json(errorResult.response);
            });
             return;
        }
        // 登录成功

        const tokenPayload = {
            userId: user.id,
            username: user.username
        };
        const token = jwt.sign(tokenPayload, secretKey, { expiresIn: '120s' });

        res.json({
            success: true,
            token: "Bearer " + token,
            message: "登录成功",
            status: 200,
            user: {
                id: user.id,
                username: user.username
            }
        });
    });
});
router.post('/register', async (req, res) => {
    const { username, password, phone } = req.body;

     //验证用户名格式
    const usernameError = ErrorHandler.validateUsername(username);
    if (usernameError) {
        ErrorHandler.createErrorResponse(usernameError, null, (err, errorResult) => {
            res.status(errorResult.statusCode).json(errorResult.response);
        });
        return;
    }
 //验证密码格式
    const passwordError = ErrorHandler.validatePassword(password);
    if (passwordError) {
        ErrorHandler.createErrorResponse(passwordError, null, (err, errorResult) => {
            res.status(errorResult.statusCode).json(errorResult.response);
        });
        return;
    }
//验证手机号格式
    const phoneError = ErrorHandler.validatePhone(phone);
    if (phoneError) {
        ErrorHandler.createErrorResponse(phoneError, null, (err, errorResult) => {
            res.status(errorResult.statusCode).json(errorResult.response);
        });
        return;
    }

    // 先检查用户名是否已存在
    const checkUserSql = 'SELECT * FROM users WHERE username = ?';
    db.query(checkUserSql, [username], async (err, userResults) => {
        if (err) {
            console.error('检查用户失败：' + err.message);
            ErrorHandler.createErrorResponse('SYSTEM_001', { databaseError: err.message }, (err, errorResult) => {
                res.status(errorResult.statusCode).json(errorResult.response);
            });
            return;
        }

        if (userResults.length > 0) {
            ErrorHandler.createErrorResponse('REGISTER_004', { username }, (err, errorResult) => {
                res.status(errorResult.statusCode).json(errorResult.response);
            });
            return;
        }

        // 检查手机号是否已存在
        const checkPhoneSql = 'SELECT * FROM users WHERE phone = ?';
        db.query(checkPhoneSql, [phone], async (err, phoneResults) => {
            if (err) {
                ErrorHandler.createErrorResponse('SYSTEM_001', { databaseError: err.message }, (err, errorResult) => {
                    res.status(errorResult.statusCode).json(errorResult.response);
                });
                return;
            }

            if (phoneResults.length > 0) {
                ErrorHandler.createErrorResponse('REGISTER_005', { phone }, (err, errorResult) => {
                    res.status(errorResult.statusCode).json(errorResult.response);
                });
                return;
            }
            const saltRounds = 12;
            const passwordHash = await bcrypt.hash(password, saltRounds);
            // 插入新用户
            const insertSql = 'INSERT INTO users(username, password, phone) VALUES(?, ?, ?)';
            db.query(insertSql, [username, passwordHash, phone], (err, result) => {
                if (err) {
                    console.error('添加失败：' + err.message);
                    ErrorHandler.createErrorResponse('SYSTEM_001', { databaseError: err.message }, (err, errorResult) => {
                        res.status(errorResult.statusCode).json(errorResult.response);
                    });
                    return;
                }

                if (result.affectedRows === 1) {
                    res.json({
                        success: true,
                        msg: "注册成功",
                        status: 200,
                        data: {
                            userId: result.insertId,
                            username: username,
                            phone: phone
                        }
                    });
                } else {
                    ErrorHandler.createErrorResponse('SYSTEM_001', null, (err, errorResult) => {
                        res.status(errorResult.statusCode).json(errorResult.response);
                    });
                }
            });
        });
    });
});




module.exports = router;