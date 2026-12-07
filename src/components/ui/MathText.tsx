import { Fragment, useMemo } from 'react';

import { Box, type SxProps, type Theme } from '@mui/material';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathSegment {
  type: 'text' | 'inline' | 'block';
  content: string;
}

const MATH_TOKEN_REGEX =
  /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?!\s)(?:\\.|[^$\n\\])+?(?<!\s)\$)/g;

function tokenizeMathText(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(MATH_TOKEN_REGEX)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ type: 'text', content: input.slice(lastIndex, index) });
    }

    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'block', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      segments.push({ type: 'block', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      segments.push({ type: 'inline', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ type: 'inline', content: token.slice(1, -1).trim() });
    } else {
      segments.push({ type: 'text', content: token });
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }

  return segments;
}

function renderLatex(expression: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expression, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return expression;
  }
}

interface MathTextProps {
  text: string;
  component?: 'div' | 'span';
  sx?: SxProps<Theme>;
}

/**
 * Renders plain text with inline ($...$, \(...\)) and display ($$...$$, \[...\])
 * LaTeX mathematical expressions via KaTeX. Safe for mixed Indonesian exam items
 * (TIU numerik, UTBK Penalaran Matematika, Fisika/Kimia/Biologi SMA).
 */
export default function MathText({ text, component = 'div', sx }: MathTextProps) {
  const segments = useMemo(() => tokenizeMathText(text), [text]);

  return (
    <Box
      component={component}
      sx={[
        {
          whiteSpace: 'pre-line',
          overflowWrap: 'anywhere',
          '& .katex-display': {
            my: 1.25,
            overflowX: 'auto',
            overflowY: 'hidden',
            py: 0.25,
          },
          '& .katex': {
            fontSize: '1.05em',
          },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <Fragment key={index}>{segment.content}</Fragment>;
        }

        const isBlock = segment.type === 'block';
        const html = renderLatex(segment.content, isBlock);

        return (
          <Box
            key={index}
            component={isBlock ? 'div' : 'span'}
            sx={{ display: isBlock ? 'block' : 'inline' }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </Box>
  );
}
