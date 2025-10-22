const db = require('../DB/index');

class ErrorHandler {
   
      //根据错误码获取错误信息
     
    static getErrorInfo(errorCode, callback) {
        const sql = 'SELECT * FROM error_dictionary WHERE error_code = ?';
        db.query(sql, [errorCode], (err, results) => {
            if (err || results.length === 0) {
                // 如果查询失败或找不到错误码，返回默认错误
                return callback(null, {
                    error_code: 'SYSTEM_001',
                    error_message: '系统内部错误',
                    solution: '服务器遇到未知错误，请稍后重试',
                    http_status: 500
                });
            }
            callback(null, results[0]);
        });
    }

   
     // 创建错误响应
     
    static createErrorResponse(errorCode, additionalInfo, callback) {
        this.getErrorInfo(errorCode, (err, errorInfo) => {
            if (err) {
                return callback(null, {
                    statusCode: 500,
                    response: {
                        success: false,
                        error: {
                            code: 'SYSTEM_001',
                            message: '系统内部错误',
                            solution: '请稍后重试'
                        }
                    }
                });
            }

            const response = {
                success: false,
                error: {
                    code: errorInfo.error_code,
                    message: errorInfo.error_message,
                    solution: errorInfo.solution,
                     details: additionalInfo
                },
                timestamp: new Date().toISOString()
            };

            callback(null, {
                statusCode: errorInfo.http_status,
                response: response
            });
        });
    }

    
     //验证用户名格式
     
    static validateUsername(username) {
        if (!username || username.trim() === '') {
            return 'REGISTER_001'; // 用户名不能为空
        }
        const usernameRegex = /^[a-zA-Z0-9]+$/;
        if (!usernameRegex.test(username)) {
            return 'REGISTER_006'; // 用户名格式错误
        }
        return null;
    }

    
     //验证密码格式
     
    static validatePassword(password) {
        if (!password || password.trim() === '') {
            return 'REGISTER_002'; // 密码不能为空
        }
        const passwordRegex = /^[a-zA-Z0-9]+$/;
        if (!passwordRegex.test(password)) {
            return 'REGISTER_007'; // 密码格式错误
        }
        return null;
    }

    
      //验证手机号格式
     
    static validatePhone(phone) {
        if (!phone || phone.trim() === '') {
            return 'REGISTER_003'; // 手机号不能为空
        }
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
            return 'REGISTER_008'; // 手机号格式错误
        }
        return null;
    }
}

module.exports = ErrorHandler;