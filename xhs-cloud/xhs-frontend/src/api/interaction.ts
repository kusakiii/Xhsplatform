import request from '@/utils/request'

/** xhs-interaction 服务 API */
export const interactionApi = {
  /** 点赞笔记（Redis 去重 + 异步落库） */
  like: (noteId: number | string) =>
    request.post(`/interaction/like/${noteId}`),

  /** 取消点赞（预留） */
  unlike: (noteId: number | string) =>
    request.delete(`/interaction/like/${noteId}`),
}
