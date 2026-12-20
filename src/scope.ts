// Teaching priority, never an assertion about official question frequency.
export function scope(title: string) {
  if (/HTTPS|nextval|计数排序|IMAP|发展历程|静态链表/.test(title))
    return "拓展阅读";
  if (
    /KMP|串的定义|朴素匹配|数据校验|双端队列|共享栈|最佳归并树|括号匹配|总线标准|ALOHA|奇偶校验/.test(
      title,
    )
  )
    return "辅助理解";
  return "主线复习";
}
