import request from '@/utils/request'

/** xhs-post 服务 API */
export const postApi = {
  /** 首页瀑布流 */
  feed: (pageNo = 1, pageSize = 10) =>
    request.get('/post/feed', { params: { pageNo, pageSize } }),

  /** 发布笔记 */
  publish: (data: {
    title: string; content: string; type: number; mediaUrls: string[]
  }) => request.post('/post/publish', data),

  /** 模拟图片上传 */
  upload: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return request.post('/oss/upload', fd)
  },
}
