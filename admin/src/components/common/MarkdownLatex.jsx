import React, { useEffect, useMemo, useRef } from 'react';
import { parseMarkdown } from '../../utils/parseMarkdown';
import { typesetMath } from '../../utils/typesetMath';

const MATH_DELIMITER_REGEX = /(\$[^$]+\$|\\\(|\\\[)/;

/**
 * Render nội dung câu hỏi/đáp án có Markdown + LaTeX.
 * - Memoize parseMarkdown và chỉ gọi MathJax khi nội dung thực sự có công thức toán.
 */
const MarkdownLatex = React.memo(({
  content,
  as: Component = 'div',
  style,
  className,
}) => {
  const rootRef = useRef(null);
  const rawContent = content || '';
  const hasMath = useMemo(() => MATH_DELIMITER_REGEX.test(rawContent), [rawContent]);
  const html = useMemo(() => parseMarkdown(rawContent), [rawContent]);

  useEffect(() => {
    if (!hasMath || !rootRef.current) return;
    typesetMath(rootRef.current);
  }, [hasMath, html]);

  return (
    <Component
      ref={rootRef}
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

MarkdownLatex.displayName = 'MarkdownLatex';

export default MarkdownLatex;
