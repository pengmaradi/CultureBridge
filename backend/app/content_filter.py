import re
import logging

logger = logging.getLogger(__name__)

# 多语言敏感词列表（DE/FR/IT/EN）
BLOCKED_TERMS = [
    # 英语
    "porn", "sex", "nude", "naked", "xxx", "adult", "escort",
    "prostitut", "erotic", "fetish", "masturbat", "orgasm",
    "penis", "vagina", "breast", "nipple", "genital",
    # 德语
    "porno", "nackt", "erotik", "prostituiert", "hure",
    "ficken", "wichsen", "titten", "schwanz",
    # 法语
    "porno", "nu ", "nue", "érotique", "prostituée", "putain",
    "baiser", "seins", "bite",
    # 意大利语
    "porno", "nudo", "erotico", "prostituta", "puttana",
    "fottere", "cazzo", "tette",
    # 中文拼音/常见
    "seqing", "huangse", "piaochang",
]

def contains_inappropriate_content(text: str) -> bool:
    """检查文本是否包含不适当内容"""
    if not text:
        return False
    text_lower = text.lower()
    for term in BLOCKED_TERMS:
        if term in text_lower:
            logger.warning(f"Inappropriate content detected: '{term}' in text")
            return True
    return False


def filter_profile_fields(data: dict) -> tuple[bool, str]:
    """
    检查 profile 字段是否包含不适当内容
    返回 (is_clean, field_name)
    """
    fields_to_check = ['bio', 'interests', 'skills', 'needs']
    for field in fields_to_check:
        value = data.get(field, '')
        if value and contains_inappropriate_content(value):
            return False, field
    return True, ''


def filter_comment(text: str) -> tuple[bool, str]:
    """
    检查评论内容
    返回 (is_clean, reason)
    """
    if contains_inappropriate_content(text):
        return False, "Comment contains inappropriate content."
    return True, ''