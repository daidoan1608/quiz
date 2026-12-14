import React from 'react';
import {
  PageErrorState,
  SectionLoadingState,
} from 'components/common/PageState';
import { LeaderboardRow } from './LeaderboardRow';

export const LeaderboardTable = ({
  currentUserId,
  displayedLeaderboard,
  error,
  filterCriteria,
  isLoading,
  retry,
  texts,
}) => (
  <div className="lg:col-span-8 xl:col-span-9">
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
      <div className="grid grid-cols-12 gap-2 sm:gap-4 px-3 sm:px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
        <div className="col-span-3 sm:col-span-2 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pl-1 sm:pl-2">
          {texts.rankHeader || 'Hạng'}
        </div>
        <div className="col-span-6 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {texts.userHeader || 'Người dùng'}
        </div>
        <div className="col-span-3 sm:col-span-4 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {filterCriteria === 'total'
            ? texts.totalScoreShort || 'Tổng điểm'
            : texts.avgScoreShort || 'Điểm TB'}
        </div>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {isLoading ? (
          <SectionLoadingState className="py-20" minHeightClassName="min-h-40" />
        ) : error ? (
          <PageErrorState
            className="border-0 shadow-none rounded-none py-12"
            error={error}
            onRetry={retry}
          />
        ) : displayedLeaderboard.length > 0 ? (
          displayedLeaderboard.map((item) => (
            <LeaderboardRow
              key={`${item.userId}-${item.rank}`}
              currentUserId={currentUserId}
              item={item}
              texts={texts}
            />
          ))
        ) : (
          <div className="py-20 text-center text-gray-500 dark:text-gray-400">
            {texts.noResultMessage || 'Chưa có dữ liệu xếp hạng.'}
          </div>
        )}
      </div>
    </div>
  </div>
);
