import { useState } from 'react';
import { EntryLayout } from '../components/EntryLayout';
import { Failure } from '../components/Failure';
import { useSession } from '../hooks/useSession';
import { readSetupCode } from '../services/setupCode';
import { EntryView } from './EntryView';
import { SetupView } from './SetupView';
import { TableView } from './TableView';

export function AppView() {
  const { state, refresh, expire, setUp, enter, leave } = useSession();
  const [setupCode] = useState(readSetupCode);
  switch (state.status) {
    case 'loading':
      return <EntryLayout><p role="status">Abrindo a mesa…</p></EntryLayout>;
    case 'failed':
      return <EntryLayout><Failure message={state.message} onRetry={refresh} /></EntryLayout>;
    case 'setup':
      return <SetupView code={setupCode} onSetUp={setUp} />;
    case 'entry':
      return <EntryView participants={state.participants} notice={state.notice ?? null} onEnter={enter} onRefresh={refresh} />;
    case 'entered':
      return <TableView participant={state.participant} onLeave={leave} onSessionOver={expire} />;
  }
}
