import React, { useState } from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CalendarDays, Moon, Sun, Sparkles, Search, CheckCircle2 } from 'lucide-react';
import '../index.css';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import fixtures from './fixtures.json';
import {
  Alert,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  Checkbox,
  ChoiceGroup,
  Container,
  DataList,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  ProgressBar,
  Section,
  SegmentedControl,
  Select,
  Skeleton,
  StatusPill,
  Stepper,
  Tabs,
  Textarea,
} from '../ui';

function GalleryContent() {
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<'kit' | 'screens'>('kit');
  const [seg, setSeg] = useState<'a' | 'b'>('a');
  const [choice, setChoice] = useState<number>(1);
  const [checked, setChecked] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--pnh-bg)] text-[var(--pnh-text)] pb-16">
      <div className="sticky top-0 z-30 border-b border-[var(--pnh-border)] bg-[var(--pnh-surface-elevated)]/90 backdrop-blur-md">
        <Container className="py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-lg">{fixtures.brand}</span>
            <Badge tone="primary">UI Kit v2</Badge>
          </div>
          <div className="flex items-center gap-2">
            <SegmentedControl
              ariaLabel="preview mode"
              value={tab}
              onChange={setTab}
              items={[
                { id: 'kit', label: fixtures.tabs.kit },
                { id: 'screens', label: fixtures.tabs.screens },
              ]}
            />
            <IconButton label={fixtures.toggleTheme} onClick={toggleTheme}>
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </IconButton>
          </div>
        </Container>
      </div>

      <Container className="pt-8 space-y-8">
        <PageHeader
          eyebrow={fixtures.brand}
          title={fixtures.galleryTitle}
          description={fixtures.gallerySubtitle}
        />

        {tab === 'kit' ? (
          <div className="space-y-8">
            <Card>
              <h2 className="text-lg font-bold mb-4">{fixtures.buttons.title}</h2>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg">{fixtures.buttons.primary}</Button>
                <Button variant="secondary" size="md">{fixtures.buttons.secondary}</Button>
                <Button variant="ghost" size="md">{fixtures.buttons.ghost}</Button>
                <Button variant="link" size="sm">{fixtures.buttons.link}</Button>
                <Button variant="primary" size="md" loading>{fixtures.buttons.loading}</Button>
                <IconButton label="search" variant="surface">
                  <Search className="w-5 h-5" />
                </IconButton>
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-bold mb-4">{fixtures.forms.title}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label={fixtures.forms.nameLabel} hint={fixtures.forms.nameHint} htmlFor="pv-name" required>
                  <Input id="pv-name" placeholder={fixtures.forms.namePlaceholder} />
                </Field>
                <Field label={fixtures.forms.cityLabel} htmlFor="pv-city">
                  <Select id="pv-city" defaultValue={fixtures.forms.cityOptions[0]}>
                    {fixtures.forms.cityOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={fixtures.forms.errorLabel} error={fixtures.forms.errorText} htmlFor="pv-err">
                  <Input id="pv-err" hasError defaultValue="0912" dir="ltr" />
                </Field>
                <Field label={fixtures.forms.noteLabel} htmlFor="pv-note">
                  <Textarea id="pv-note" placeholder={fixtures.forms.notePlaceholder} />
                </Field>
              </div>
              <div className="mt-6 space-y-4">
                <Checkbox
                  id="pv-consent"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  label={fixtures.forms.consentLabel}
                />
                <ChoiceGroup
                  name="pv-likert"
                  legend={fixtures.forms.likertLegend}
                  value={choice}
                  onChange={setChoice}
                  columns={2}
                  options={fixtures.forms.likert.map((l, i) => ({ value: i, label: l }))}
                />
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-bold mb-4">{fixtures.badges.title}</h2>
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <StatusPill tone="confirmed">{fixtures.badges.confirmed}</StatusPill>
                <StatusPill tone="pending">{fixtures.badges.pending}</StatusPill>
                <StatusPill tone="cancelled">{fixtures.badges.cancelled}</StatusPill>
                <Badge tone="info">{fixtures.badges.info}</Badge>
                <Badge tone="success">{fixtures.badges.success}</Badge>
                <Badge tone="warning">{fixtures.badges.warning}</Badge>
                <Badge tone="error">{fixtures.badges.error}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Tabs
                  ariaLabel="tabs sample"
                  value={seg}
                  onChange={setSeg}
                  items={[
                    { id: 'a', label: fixtures.badges.segmentA, count: fixtures.badges.countA },
                    { id: 'b', label: fixtures.badges.segmentB, count: fixtures.badges.countB },
                  ]}
                />
                <Avatar alt={fixtures.screens.sampleDoctor} size="md" />
              </div>
            </Card>

            <Card className="space-y-5">
              <h2 className="text-lg font-bold">{fixtures.feedback.title}</h2>
              <Stepper steps={fixtures.feedback.steps} currentIndex={2} ariaLabel="stepper" />
              <ProgressBar value={4} max={7} label="progress" />
              <Alert tone="info" title={fixtures.feedback.alertTitle}>
                {fixtures.feedback.alertBody}
              </Alert>
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  {fixtures.feedback.openModal}
                </Button>
                <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                  {fixtures.feedback.openSheet}
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <EmptyState
                  icon={<CalendarDays className="w-6 h-6" />}
                  title={fixtures.feedback.emptyTitle}
                  description={fixtures.feedback.emptyDesc}
                />
                <div className="space-y-3 p-5 rounded-[var(--pnh-radius-lg)] border border-[var(--pnh-border)]">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-10 w-36 rounded-full" />
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-bold mb-4">{fixtures.dataList.title}</h2>
              <DataList
                rows={fixtures.dataList.rows}
                rowKey={(r) => r.id}
                columns={[
                  { key: 'therapist', header: fixtures.dataList.colTherapist, render: (r) => <strong>{r.therapist}</strong> },
                  { key: 'mode', header: fixtures.dataList.colMode, render: (r) => r.mode },
                  { key: 'time', header: fixtures.dataList.colTime, render: (r) => r.time },
                  {
                    key: 'status',
                    header: fixtures.dataList.colStatus,
                    render: (r) => <StatusPill tone={r.tone as 'confirmed' | 'pending'}>{r.status}</StatusPill>,
                  },
                ]}
              />
            </Card>
          </div>
        ) : (
          <Section>
            <Card variant="glass" padding="lg" className="text-center space-y-3">
              <Sparkles className="w-8 h-8 mx-auto text-[var(--pnh-primary-text)]" />
              <h2 className="text-xl font-bold">{fixtures.screens.heading}</h2>
              <p className="text-sm text-[var(--pnh-text-muted)]">{fixtures.screens.sub}</p>
            </Card>
          </Section>
        )}
      </Container>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={fixtures.feedback.modalTitle}
        description={fixtures.feedback.modalDesc}
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed">{fixtures.feedback.modalBody}</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>{fixtures.buttons.ghost}</Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              <CheckCircle2 className="w-4 h-4" />
              {fixtures.buttons.secondary}
            </Button>
          </div>
        </div>
      </Modal>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={fixtures.feedback.modalTitle}
        description={fixtures.feedback.modalDesc}
      >
        <p className="text-sm text-[var(--pnh-text-muted)] leading-relaxed mb-4">{fixtures.feedback.modalBody}</p>
        <Button fullWidth onClick={() => setSheetOpen(false)}>{fixtures.buttons.secondary}</Button>
      </BottomSheet>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <GalleryContent />
    </ThemeProvider>
  </StrictMode>,
);
