package com.xhs.post.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.xhs.post.entity.NoteMedia;
import com.xhs.post.mapper.NoteMediaMapper;
import com.xhs.post.service.NoteMediaService;
import org.springframework.stereotype.Service;

/**
 * 笔记媒体资源业务实现
 */
@Service
public class NoteMediaServiceImpl extends ServiceImpl<NoteMediaMapper, NoteMedia> implements NoteMediaService {
}
