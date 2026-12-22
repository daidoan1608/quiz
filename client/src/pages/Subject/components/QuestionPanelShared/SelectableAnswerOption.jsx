import React from 'react';
import { parseMarkdown } from 'utils/markdown/parseMarkdown';

export default function SelectableAnswerOption({
  answer,
  answerClassName,
  disabled = false,
  inputName,
  inputType,
  isSelected,
  onSelect,
  suffix,
}) {
  return (
    <label
      className={`flex cursor-pointer items-start rounded-xl border p-4 transition-all duration-200 hover:shadow-md ${answerClassName}`}
    >
      <input
        type={inputType}
        name={inputName}
        className="mt-0.5 h-5 w-5 flex-shrink-0 border-gray-300 text-primary focus:ring-primary"
        checked={isSelected}
        onChange={onSelect}
        disabled={disabled}
      />
      <span
        className={`ml-4 min-w-0 flex-1 break-words overflow-x-auto overflow-y-hidden py-1 -my-1 text-base font-medium ${
          isSelected && !suffix ? 'text-primary dark:text-white' : ''
        }`}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(answer.content) }}
      />
      {suffix}
    </label>
  );
}
