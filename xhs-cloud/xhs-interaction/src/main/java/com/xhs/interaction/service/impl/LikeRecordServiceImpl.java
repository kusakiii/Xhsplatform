package com.xhs.interaction.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.xhs.interaction.entity.LikeRecord;
import com.xhs.interaction.mapper.LikeRecordMapper;
import com.xhs.interaction.service.LikeRecordService;
import org.springframework.stereotype.Service;

/**
 * 点赞记录 Service 实现
 */
@Service
public class LikeRecordServiceImpl
        extends ServiceImpl<LikeRecordMapper, LikeRecord>
        implements LikeRecordService {
}
