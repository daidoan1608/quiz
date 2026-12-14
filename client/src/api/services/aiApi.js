import { authAxios, publicAxios } from '../axiosConfig';
import { API_BASE_URL } from '../http/clientConfig';
import { getCookieValue } from '../http/csrf';
import { getResponseData } from './apiResponse';

const buildStreamUrl = (path) => {
  const base = (API_BASE_URL || '/api/v1/').replace(/\/$/, '');
  const cleanPath = path.replace(/^\//, '');
  return `${base}/${cleanPath}`;
};

const buildStreamHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  };
  const xsrfToken = getCookieValue('XSRF-TOKEN');
  if (xsrfToken) {
    headers['X-XSRF-TOKEN'] = xsrfToken;
  }
  return headers;
};

const parseSseBlock = (block) => {
  let eventName = 'message';
  const dataLines = [];

  for (const rawLine of block.split(/\r?\n/)) {
    if (!rawLine || rawLine.startsWith(':')) continue;
    if (rawLine.startsWith('event:')) {
      eventName = rawLine.slice(6).trim();
    } else if (rawLine.startsWith('data:')) {
      dataLines.push(rawLine.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) return null;
  const rawData = dataLines.join('\n');
  try {
    return { event: eventName, data: JSON.parse(rawData) };
  } catch {
    return { event: eventName, data: { text: rawData } };
  }
};

const extractFetchErrorMessage = async (response) => {
  try {
    const body = await response.json();
    return body?.detail || body?.message || `Yêu cầu thất bại (HTTP ${response.status})`;
  } catch {
    return `Yêu cầu thất bại (HTTP ${response.status})`;
  }
};

export const aiApi = {
  explainQuestion(questionId, selectedAnswerIds = [], refresh = false) {
    return authAxios
      .post('ai/explain-question', {
        questionId,
        selectedAnswerIds,
        refresh: refresh === true,
      })
      .then((response) => getResponseData(response, null));
  },

  async explainQuestionStream(
    questionId,
    selectedAnswerIds = [],
    refresh = false,
    { onMeta, onChunk, onDone, signal } = {}
  ) {
    const payload = JSON.stringify({
      questionId,
      selectedAnswerIds,
      refresh: refresh === true,
    });
    const url = buildStreamUrl('ai/explain-question/stream');

    const doFetch = () =>
      fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: buildStreamHeaders(),
        body: payload,
        signal,
      });

    let response = await doFetch();

    if (response.status === 401) {
      await publicAxios.post('/auth/refresh');
      response = await doFetch();
    }

    if (!response.ok) {
      const errorMessage = await extractFetchErrorMessage(response);
      throw new Error(errorMessage);
    }

    if (!response.body) {
      const fallback = await aiApi.explainQuestion(questionId, selectedAnswerIds, refresh);
      onMeta?.({
        questionId: fallback?.questionId ?? questionId,
        cached: Boolean(fallback?.cached),
        provider: fallback?.provider || 'ai',
      });
      if (fallback?.explanation) {
        onChunk?.(fallback.explanation);
      }
      onDone?.(fallback);
      return fallback;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let meta = { questionId, cached: false, provider: 'gemini' };
    let fullText = '';
    let streamDone = false;

    const handleParsedEvent = (parsed) => {
      if (!parsed) return;
      if (parsed.event === 'meta') {
        meta = { ...meta, ...parsed.data };
        onMeta?.(meta);
      } else if (parsed.event === 'chunk') {
        const text = parsed.data?.text || '';
        if (text) {
          fullText += text;
          onChunk?.(text);
        }
      } else if (parsed.event === 'done') {
        streamDone = true;
        meta = { ...meta, ...parsed.data };
        onDone?.({ ...meta, explanation: fullText });
      } else if (parsed.event === 'error') {
        throw new Error(parsed.data?.message || 'Không thể lấy giải thích từ AI vào lúc này.');
      }
    };

    try {
      while (!streamDone) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let separatorIndex;
        while ((separatorIndex = buffer.search(/\r?\n\r?\n/)) !== -1) {
          const match = buffer.match(/\r?\n\r?\n/);
          const delimiterLength = match ? match[0].length : 2;
          const block = buffer.slice(0, separatorIndex);
          buffer = buffer.slice(separatorIndex + delimiterLength);
          handleParsedEvent(parseSseBlock(block));
          if (streamDone) break;
        }
      }

      if (!streamDone) {
        const trailing = buffer.trim();
        if (trailing) {
          handleParsedEvent(parseSseBlock(trailing));
        }
      }
    } catch (readError) {
      if (!streamDone) {
        throw readError;
      }
    } finally {
      reader.releaseLock();
    }

    return {
      ...meta,
      explanation: fullText,
    };
  },

  getLearningRoadmap(forceRefresh = false) {
    return authAxios
      .get('ai/roadmap', {
        params: { refresh: forceRefresh },
      })
      .then((response) => getResponseData(response, null));
  },

  analyzeExamResult(userExamId) {
    return authAxios
      .post('ai/analyze-exam-result', { userExamId })
      .then((response) => getResponseData(response, null));
  },
};
