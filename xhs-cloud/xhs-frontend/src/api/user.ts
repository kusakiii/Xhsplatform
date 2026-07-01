import request from '@/utils/request'

/** xhs-user 服务 API */
export const userApi = {
  /** 发送验证码 */
  sendCode: (phone: string) =>
    request.post('/user/auth/sendCode', null, { params: { phone } }),

  /** 手机号 + 验证码登录 → { tokenValue, loginId } */
  login: (phone: string, code: string) =>
    request.post('/user/auth/login', null, { params: { phone, code } }),

  /** 获取当前用户信息 */
  info: () => request.get('/user/info'),
}
