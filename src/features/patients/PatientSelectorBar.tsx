import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Pencil, Search, UserPlus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { cn } from '../../lib/cn';
import {
  selectActivePathology,
  selectPatients,
  selectSelectedPatientId,
  useAppStore,
} from '../../store';
import { PATHOLOGY_REGISTRY } from '../pathology/pathologyRegistry';

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function PatientSelectorBar() {
  const { t, i18n } = useTranslation('common');
  const patients = useAppStore(selectPatients);
  const selectedPatientId = useAppStore(selectSelectedPatientId);
  const activePathology = useAppStore(selectActivePathology);

  const selectPatient = useAppStore((s) => s.selectPatient);
  const openPatientModal = useAppStore((s) => s.openPatientModal);

  const [query, setQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);
  const pathologyDef = PATHOLOGY_REGISTRY[activePathology];

  const sortedPatients = useMemo(
    () =>
      [...patients].sort((a, b) =>
        a.fullName.localeCompare(b.fullName, i18n.language, {
          sensitivity: 'base',
        })
      ),
    [patients, i18n.language]
  );

  const filteredPatients = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return sortedPatients.slice(0, 8);
    return sortedPatients
      .filter((p) => {
        const haystack = normalizeSearch(
          `${p.fullName} ${p.recordId} ${p.treatment}`
        );
        return haystack.includes(q);
      })
      .slice(0, 10);
  }, [query, sortedPatients]);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isSearchOpen]);

  const handleChoosePatient = (patientId: string) => {
    selectPatient(patientId);
    setQuery('');
    setIsSearchOpen(false);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isSearchOpen && (event.key === 'ArrowDown' || event.key === 'Enter')) {
      setIsSearchOpen(true);
      return;
    }

    if (event.key === 'Escape') {
      setIsSearchOpen(false);
      return;
    }

    if (filteredPatients.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % filteredPatients.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIdx(
        (prev) => (prev - 1 + filteredPatients.length) % filteredPatients.length
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filteredPatients[highlightedIdx] ?? filteredPatients[0];
      if (target) handleChoosePatient(target.id);
    }
  };

  const selectOptions =
    sortedPatients.length > 0
      ? sortedPatients.map((p) => ({
          value: p.id,
          label: `${p.fullName}${p.recordId ? ` (${p.recordId})` : ''}`,
        }))
      : [{ value: '', label: t('patient.quickPatientPlaceholder') }];

  return (
    <Card padding="sm" className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end flex-1 min-w-0">
          {patients.length > 0 ? (
            <div ref={searchContainerRef} className="relative w-full sm:w-64">
              <label
                htmlFor="patient-search-input"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                {t('patient.searchLabel')}
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="patient-search-input"
                  type="text"
                  role="combobox"
                  aria-expanded={isSearchOpen}
                  aria-autocomplete="list"
                  value={query}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={t('patient.searchPlaceholder')}
                  className="h-11 sm:h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] pl-8 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setIsSearchOpen(false);
                    }}
                    aria-label={t('patient.searchClear')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              {isSearchOpen ? (
                <div
                  role="listbox"
                  aria-label={t('patient.searchLabel')}
                  className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--surface-raised)] p-1 shadow-lg"
                >
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map((patient, idx) => {
                      const isCurrent = patient.id === selectedPatientId;
                      const isHighlighted = idx === highlightedIdx;
                      return (
                        <button
                          key={patient.id}
                          type="button"
                          role="option"
                          aria-selected={isCurrent}
                          onMouseEnter={() => setHighlightedIdx(idx)}
                          onClick={() => handleChoosePatient(patient.id)}
                          className={cn(
                            'flex min-h-[44px] w-full flex-col justify-center rounded-lg px-3 py-2 text-left transition-colors cursor-pointer',
                            isHighlighted
                              ? 'bg-[var(--accent-soft)]'
                              : 'hover:bg-[var(--surface-subtle)]'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]">
                            <span className="truncate">{patient.fullName}</span>
                            {patient.recordId ? (
                              <span className="font-mono text-[11px] font-medium text-[var(--text-muted)] shrink-0 tabular-nums">
                                {patient.recordId}
                              </span>
                            ) : null}
                          </div>
                          {(patient.age !== null || patient.treatment) ? (
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] truncate">
                              {patient.age !== null ? (
                                <span className="font-mono tabular-nums">
                                  {patient.age} {t('patient.years')}
                                </span>
                              ) : null}
                              {patient.age !== null && patient.treatment ? (
                                <span aria-hidden="true">·</span>
                              ) : null}
                              {patient.treatment ? (
                                <span className="truncate">{patient.treatment}</span>
                              ) : null}
                            </div>
                          ) : null}
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-3 py-3 text-xs text-[var(--text-muted)]">
                      {t('patient.searchNoResults')}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="w-full sm:max-w-xs">
            <Select
              label={t('patient.selectPatient')}
              value={selectedPatientId}
              options={selectOptions}
              onChange={(e) => selectPatient(e.target.value)}
              disabled={patients.length === 0}
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)] pb-2 min-w-0">
            <span className="font-medium text-[var(--text-secondary)]">
              {t(pathologyDef.shortTitleKey)}
            </span>
            {selectedPatient ? (
              <>
                {selectedPatient.age !== null ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {selectedPatient.age} {t('patient.years')}
                    </span>
                  </>
                ) : null}
                {selectedPatient.treatment ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[220px]">
                      {selectedPatient.treatment}
                    </span>
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {selectedPatient ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => openPatientModal(selectedPatient.id)}
            >
              {t('patient.editPatient')}
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<UserPlus className="h-3.5 w-3.5" />}
            onClick={() => openPatientModal(null)}
          >
            {t('patient.newPatient')}
          </Button>
        </div>
      </div>
    </Card>
  );
}
