import React from 'react';
import { PageContainer } from 'components/common/PageContainer';
import { PageErrorState, PageLoadingState } from 'components/common/PageState';
import { AccountView } from './components/AccountView';
import { useAccountPage } from './hooks/useAccountPage';

const Account = () => {
  const accountPage = useAccountPage();

  if (accountPage.loading) {
    return <PageLoadingState type="profile" minHeightClassName="flex-1" />;
  }

  if (accountPage.loadError) {
    return (
      <PageContainer className="py-12">
        <PageErrorState
          error={accountPage.loadError}
          onRetry={accountPage.retry}
        />
      </PageContainer>
    );
  }

  return <AccountView {...accountPage} />;
};

export default Account;
