import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppChip } from '@/components/ui/AppChip';
import { AppTextField } from '@/components/ui/AppTextField';
import { maskPhoneBR } from '@/features/reception/inputMasks';
import { API_BASE_URL, apiJson } from '@/lib/api';

type AppointmentUiType = 'VET' | 'BANHO' | 'TOSA';

type ApiListResponse<T> = { items: T[] };
type ApiItemResponse<T> = { item: T };

function LoadStatusLines({
  palette,
  apiBaseUrl,
  isLoading,
  loadError,
  statusMessage,
}: Readonly<{
  palette: { mutedText: string };
  apiBaseUrl: string;
  isLoading: boolean;
  loadError: string | null;
  statusMessage: string | null;
}>) {
  return (
    <>
      {isLoading ? (
        <Text style={[styles.hint, { color: palette.mutedText }]}>Carregando dados do banco...</Text>
      ) : null}
      {loadError ? (
        <Text style={[styles.hint, { color: palette.mutedText }]}>{`Erro API (${apiBaseUrl}): ${loadError}`}</Text>
      ) : null}
      {statusMessage ? <Text style={[styles.hint, { color: palette.mutedText }]}>{statusMessage}</Text> : null}
    </>
  );
}

function mapUiTypeToApi(value: AppointmentUiType) {
  if (value === 'VET') return 'VETERINARIO';
  return value;
}

function getProfessionalPlaceholder(type: AppointmentUiType, vetsCount: number, responsaveisCount: number) {
  if (type === 'VET') return vetsCount === 0 ? 'Cadastre um veterinário acima' : 'Toque para selecionar';
  return responsaveisCount === 0 ? 'Cadastre um responsável acima' : 'Toque para selecionar';
}

function getProfessionalSelectUi({
  type,
  vetsCount,
  responsaveisCount,
  selectedVetName,
  selectedResponsavelName,
}: {
  type: AppointmentUiType;
  vetsCount: number;
  responsaveisCount: number;
  selectedVetName: string | null;
  selectedResponsavelName: string | null;
}) {
  const isVet = type === 'VET';
  return {
    label: isVet ? 'Veterinário(a)' : 'Responsável (banho/tosa)',
    value: isVet ? selectedVetName ?? undefined : selectedResponsavelName ?? undefined,
    placeholder: getProfessionalPlaceholder(type, vetsCount, responsaveisCount),
    disabled: isVet ? vetsCount === 0 : responsaveisCount === 0,
  };
}

async function createAgendamentoFromState({
  selectedPetId,
  criadoPorUsuarioId,
  type,
  selectedVetId,
  selectedResponsavelId,
  scheduleDateIso,
  scheduleTimeHHMM,
  notes,
  setIsLoading,
  setStatusMessage,
  onSuccess,
}: {
  selectedPetId: number | null;
  criadoPorUsuarioId: number | null;
  type: AppointmentUiType;
  selectedVetId: number | null;
  selectedResponsavelId: number | null;
  scheduleDateIso: string;
  scheduleTimeHHMM: string;
  notes: string;
  setIsLoading: (value: boolean) => void;
  setStatusMessage: (value: string | null) => void;
  onSuccess?: () => void;
}) {
  if (!selectedPetId) return;

  if (!criadoPorUsuarioId) {
    Alert.alert('Erro', 'Nenhum usuário ativo encontrado no banco.');
    setStatusMessage('Nenhum usuário ativo no banco para salvar o agendamento.');
    return;
  }

  if (!scheduleDateIso || !scheduleTimeHHMM) {
    Alert.alert('Erro', 'Selecione data e horário.');
    setStatusMessage('Selecione data e horário.');
    return;
  }

  if (!isWeekdayIsoDate(scheduleDateIso)) {
    Alert.alert('Erro', 'O estabelecimento funciona apenas de segunda a sexta.');
    setStatusMessage('Selecione um dia útil (segunda a sexta).');
    return;
  }

  const inicioLocal = buildLocalDateTimeFromIsoAndHour(scheduleDateIso, scheduleTimeHHMM);
  if (!inicioLocal) {
    Alert.alert('Erro', 'Data/Hora inválidas.');
    setStatusMessage('Data/Hora inválidas.');
    return;
  }

  const now = new Date();
  if (inicioLocal.getTime() < now.getTime()) {
    Alert.alert('Erro', 'Não é permitido agendar em data/horário passado.');
    setStatusMessage('Não é permitido agendar em data/horário passado.');
    return;
  }

  setIsLoading(true);
  try {
    await apiJson<ApiItemResponse<unknown>>('/api/agendamentos', {
      method: 'POST',
      body: JSON.stringify({
        pacienteId: selectedPetId,
        criadoPorUsuarioId,
        tipoAtendimento: mapUiTypeToApi(type),
        inicio: inicioLocal.toISOString(),
        observacoes: notes.trim().length > 0 ? notes.trim() : null,
        veterinarioId: type === 'VET' ? selectedVetId : null,
        responsavelId: type === 'VET' ? null : selectedResponsavelId,
      }),
    });

    Alert.alert('Sucesso', 'Agendamento salvo no banco.');
    setStatusMessage('Agendamento salvo no banco.');

    onSuccess?.();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao criar agendamento.';
    Alert.alert('Erro', message);
    setStatusMessage(`Erro ao criar agendamento: ${message}`);
  } finally {
    setIsLoading(false);
  }
}

function normalizeDateOnlyInput(value: string): string | null {
  const s = value.trim();
  if (!s) return null;

  // YYYY-MM-DD
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) {
    const mm = Number(iso[2]);
    const dd = Number(iso[3]);
    if (mm < 1 || mm > 12) return null;
    if (dd < 1 || dd > 31) return null;
    return `${iso[1]}-${iso[2]}-${iso[3]}`;
  }

  // DD/MM/YYYY
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (br) {
    const dd = Number(br[1]);
    const mm = Number(br[2]);
    const yyyy = Number(br[3]);
    if (mm < 1 || mm > 12) return null;
    if (dd < 1 || dd > 31) return null;
    const ddStr = String(dd).padStart(2, '0');
    const mmStr = String(mm).padStart(2, '0');
    return `${yyyy}-${mmStr}-${ddStr}`;
  }

  return null;
}

function formatDateOnlyBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function getTodayIsoDate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function compareIsoDate(a: string, b: string) {
  // Works for YYYY-MM-DD
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function getMinAllowedScheduleTimeForIsoDate(isoDate: string): string | null {
  const todayIso = getTodayIsoDate();
  const cmp = compareIsoDate(isoDate, todayIso);
  if (cmp < 0) return null;
  if (cmp > 0) return '07:00';

  const now = new Date();
  let hour = now.getHours();
  const hasPartial = now.getMinutes() !== 0 || now.getSeconds() !== 0 || now.getMilliseconds() !== 0;
  if (hasPartial) hour += 1;
  if (hour < 7) hour = 7;
  if (hour > 18) return null;
  return `${String(hour).padStart(2, '0')}:00`;
}

function filterScheduleTimeOptionsForDate(
  items: ReadonlyArray<OptionItem<string>>,
  scheduleDateIso: string
): ReadonlyArray<OptionItem<string>> {
  const minTime = getMinAllowedScheduleTimeForIsoDate(scheduleDateIso);
  if (!minTime) return [];
  return items.filter((opt) => opt.value >= minTime);
}

type OptionItem<TValue extends string> = { value: TValue; label: string };

const TIME_OPTIONS: ReadonlyArray<OptionItem<string>> = Array.from({ length: 12 }, (_, idx) => {
  const hour = 7 + idx;
  const hh = String(hour).padStart(2, '0');
  const value = `${hh}:00`;
  return { value, label: value };
});

function isWeekdayIsoDate(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return false;
  const yyyy = Number(match[1]);
  const mm = Number(match[2]);
  const dd = Number(match[3]);
  const dt = new Date(yyyy, mm - 1, dd);
  const dow = dt.getDay();
  return dow >= 1 && dow <= 5;
}

function buildLocalDateTimeFromIsoAndHour(isoDate: string, hhmm: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  const matchTime = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!match || !matchTime) return null;
  const yyyy = Number(match[1]);
  const mm = Number(match[2]);
  const dd = Number(match[3]);
  const hh = Number(matchTime[1]);
  const min = Number(matchTime[2]);
  if (mm < 1 || mm > 12) return null;
  if (dd < 1 || dd > 31) return null;
  if (hh < 0 || hh > 23) return null;
  if (min !== 0) return null;
  const dt = new Date(yyyy, mm - 1, dd, hh, 0, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

const PET_SEXO_OPTIONS: ReadonlyArray<OptionItem<'MACHO' | 'FEMEA' | 'NAO_INFORMADO'>> = [
  { value: 'MACHO', label: 'Macho' },
  { value: 'FEMEA', label: 'Fêmea' },
  { value: 'NAO_INFORMADO', label: 'Não informado' },
];

const PET_ESPECIE_OPTIONS: ReadonlyArray<OptionItem<'CACHORRO' | 'GATO' | 'PASSARINHO'>> = [
  { value: 'CACHORRO', label: 'Cachorro' },
  { value: 'GATO', label: 'Gato' },
  { value: 'PASSARINHO', label: 'Passarinho' },
];

function CalendarModal({
  visible,
  title,
  selectedDate,
  onSelectDate,
  isDateDisabled,
  disabledMessage,
  onClear,
  onClose,
}: Readonly<{
  visible: boolean;
  title: string;
  selectedDate: string | null;
  onSelectDate: (isoDate: string) => void;
  isDateDisabled?: (isoDate: string) => boolean;
  disabledMessage?: string;
  onClear: () => void;
  onClose: () => void;
}>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const initial = useMemo(() => {
    if (selectedDate) {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selectedDate);
      if (match) {
        const yyyy = Number(match[1]);
        const mm = Number(match[2]);
        const dd = Number(match[3]);
        const dt = new Date(yyyy, mm - 1, dd);
        if (!Number.isNaN(dt.getTime())) return dt;
      }
    }
    return new Date();
  }, [selectedDate]);

  const [cursor, setCursor] = useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1));

  useEffect(() => {
    setCursor(new Date(initial.getFullYear(), initial.getMonth(), 1));
  }, [initial]);

  const monthLabel = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    return new Date(y, m, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }, [cursor]);

  const days = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const firstDow = new Date(y, m, 1).getDay(); // 0=Sunday
    const daysInMonth = new Date(y, m + 1, 0).getDate();

    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < firstDow; i += 1) cells.push({ iso: null, day: null });

    for (let d = 1; d <= daysInMonth; d += 1) {
      const mm = String(m + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ iso: `${y}-${mm}-${dd}`, day: d });
    }

    while (cells.length % 7 !== 0) cells.push({ iso: null, day: null });
    return cells;
  }, [cursor]);

  const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  return (
    <ModalScaffold visible={visible} title={title} onClose={onClose}>
      <AppCard>
        <View style={styles.cardContent}>
          <View style={styles.calendarHeader}>
            <AppButton
              label="<"
              variant="secondary"
              onPress={() => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
            />
            <Text style={[styles.calendarTitle, { color: palette.text }]}>{monthLabel}</Text>
            <AppButton
              label=">"
              variant="secondary"
              onPress={() => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
            />
          </View>

          <View style={styles.calendarGrid}>
            {weekDays.map((w, idx) => (
              <Text key={`${w}-${idx}`} style={[styles.calendarDow, { color: palette.mutedText }]}>
                {w}
              </Text>
            ))}

            {days.map((cell, idx) => {
              const isSelected = Boolean(cell.iso && selectedDate && cell.iso === selectedDate);
              const isDisabled = Boolean(cell.iso && isDateDisabled?.(cell.iso));
              let opacity = 0;
              if (cell.iso) {
                opacity = 1;
                if (isDisabled) opacity = 0.35;
              }
              return (
                <Pressable
                  // eslint-disable-next-line react/no-array-index-key
                  key={`${idx}-${cell.iso ?? 'x'}`}
                  disabled={!cell.iso}
                  onPress={() => {
                    if (!cell.iso) return;
                    if (isDisabled) {
                      Alert.alert('Indisponível', disabledMessage ?? 'Selecione uma data válida.');
                      return;
                    }
                    onSelectDate(cell.iso);
                  }}
                  style={({ pressed }) => {
                    let backgroundColor = palette.card;
                    if (pressed) backgroundColor = palette.background;
                    if (isSelected) backgroundColor = palette.tint;

                    return [
                      styles.calendarCell,
                      {
                        opacity,
                        backgroundColor,
                        borderColor: palette.border,
                      },
                    ];
                  }}>
                  <Text style={[styles.calendarCellText, { color: isSelected ? palette.background : palette.text }]}>
                    {cell.day ?? ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.modalActions}>
            <AppButton label="Limpar" variant="secondary" onPress={onClear} />
            <AppButton label="Fechar" variant="secondary" onPress={onClose} />
          </View>
        </View>
      </AppCard>
    </ModalScaffold>
  );
}

type Tutor = {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  documento: string;
  endereco: string;
};

type Pet = {
  id: number;
  tutorId: number;
  nome: string;
  especie: string;
  raca: string;
  sexo: string;
  nascimento: string;
};

type Vet = {
  id: number;
  nome: string;
  crmv: string | null;
  email: string | null;
  telefone: string | null;
};

type Responsavel = {
  id: number;
  nome: string;
  email: string | null;
  telefone: string | null;
};

type TutorDraft = {
  nome: string;
  email: string;
  telefone: string;
  documento: string;
  endereco: string;
};

type PetDraft = {
  nome: string;
  tutorId: number | null;
  especie: '' | 'CACHORRO' | 'GATO' | 'PASSARINHO';
  raca: string;
  sexo: 'MACHO' | 'FEMEA' | 'NAO_INFORMADO';
  nascimento: string;
};

type VetDraft = {
  nome: string;
  crmv: string;
  email: string;
  telefone: string;
};

type ResponsavelDraft = {
  nome: string;
  email: string;
  telefone: string;
};

function ModalScaffold({
  visible,
  title,
  onClose,
  children,
}: Readonly<{ visible: boolean; title: string; onClose: () => void; children: React.ReactNode }>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <View style={[styles.modalRoot, { backgroundColor: palette.background }]}> 
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: palette.text }]}>{title}</Text>
          <Pressable onPress={onClose} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }, styles.modalClose]}>
            <Text style={[styles.modalCloseText, { color: palette.text }]}>Fechar</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.modalContent}>{children}</ScrollView>
      </View>
    </Modal>
  );
}

function normalizeText(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '');
}

function filterOptionsByLabel<TValue extends string>(
  options: ReadonlyArray<OptionItem<TValue>>,
  query: string
): ReadonlyArray<OptionItem<TValue>> {
  const q = normalizeText(query);
  if (!q) return options;
  return options.filter((o) => normalizeText(o.label).includes(q));
}

function getSelectOpacity({ disabled, pressed }: { disabled?: boolean; pressed: boolean }) {
  if (disabled) return 0.5;
  if (pressed) return 0.85;
  return 1;
}

function getPetSelectPlaceholder(selectedTutorId: number | null, petsCount: number) {
  if (selectedTutorId == null) return 'Selecione um tutor primeiro';
  if (petsCount === 0) return 'Cadastre um pet para este tutor';
  return 'Toque para selecionar';
}

function getPetSelectEmptyHint(selectedTutorId: number | null, petsCount: number) {
  if (selectedTutorId == null) return 'Selecione um tutor primeiro.';
  if (petsCount === 0) return 'Nenhum pet cadastrado para este tutor.';
  return 'Nenhum pet encontrado para a busca.';
}

function reconcileSelectedPetId(pets: ReadonlyArray<Pet>, selectedPetId: number | null, tutorId: number) {
  if (selectedPetId == null) return null;
  const pet = pets.find((p) => p.id === selectedPetId);
  if (!pet) return null;
  return pet.tutorId === tutorId ? selectedPetId : null;
}

function getTypeLabel(value: AppointmentUiType) {
  if (value === 'BANHO') return 'Banho';
  if (value === 'TOSA') return 'Tosa';
  return 'Veterinário';
}

function getPetsForTutor(pets: ReadonlyArray<Pet>, tutorId: number | null) {
  if (!tutorId) return [];
  return pets.filter((p) => p.tutorId === tutorId);
}

function filterTutorsList(tutors: ReadonlyArray<Tutor>, query: string) {
  const q = normalizeText(query);
  if (!q) return tutors;
  return tutors.filter((t) => normalizeText([t.nome, t.email, t.telefone].filter(Boolean).join(' ')).includes(q));
}

function filterPetsList(pets: ReadonlyArray<Pet>, query: string) {
  const q = normalizeText(query);
  if (!q) return pets;
  return pets.filter((p) => normalizeText([p.nome, p.especie, p.raca].filter(Boolean).join(' ')).includes(q));
}

function filterVetsList(vets: ReadonlyArray<Vet>, query: string) {
  const q = normalizeText(query);
  if (!q) return vets;
  return vets.filter((v) => normalizeText([v.nome, v.crmv, v.telefone, v.email].filter(Boolean).join(' ')).includes(q));
}

function filterResponsaveisList(responsaveis: ReadonlyArray<Responsavel>, query: string) {
  const q = normalizeText(query);
  if (!q) return responsaveis;
  return responsaveis.filter((r) => normalizeText([r.nome, r.telefone, r.email].filter(Boolean).join(' ')).includes(q));
}

function computeCanSubmit(
  type: AppointmentUiType,
  selectedTutorId: number | null,
  selectedPetId: number | null,
  dateIso: string,
  timeHHMM: string,
  selectedVetId: number | null,
  selectedResponsavelId: number | null
) {
  const hasCore = Boolean(selectedTutorId) && Boolean(selectedPetId) && dateIso.trim().length > 0 && timeHHMM.trim().length > 0;
  if (!hasCore) return false;
  if (type === 'VET') return Boolean(selectedVetId);
  return Boolean(selectedResponsavelId);
}

function SelectField({
  label,
  value,
  placeholder,
  onPress,
  disabled,
}: Readonly<{ label: string; value?: string; placeholder: string; onPress: () => void; disabled?: boolean }>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];
  const display = value && value.trim().length > 0 ? value : placeholder;
  const textColor = value && value.trim().length > 0 ? palette.text : palette.mutedText;

  return (
    <View style={styles.selectContainer}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.selectInput,
          {
            backgroundColor: palette.card,
            borderColor: palette.border,
            opacity: getSelectOpacity({ disabled, pressed }),
          },
        ]}>
        <Text style={[styles.selectText, { color: textColor }]} numberOfLines={1}>
          {display}
        </Text>
      </Pressable>
    </View>
  );
}

function SelectListModal<TItem>({
  visible,
  title,
  query,
  onChangeQuery,
  items,
  getKey,
  renderTitle,
  renderSubtitle,
  onSelect,
  onClose,
  emptyHint,
  actionLabel,
  onAction,
}: Readonly<{
  visible: boolean;
  title: string;
  query: string;
  onChangeQuery: (value: string) => void;
  items: ReadonlyArray<TItem>;
  getKey: (item: TItem) => string;
  renderTitle: (item: TItem) => string;
  renderSubtitle?: (item: TItem) => string;
  onSelect: (item: TItem) => void;
  onClose: () => void;
  emptyHint: string;
  actionLabel?: string;
  onAction?: () => void;
}>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  return (
    <ModalScaffold visible={visible} title={title} onClose={onClose}>
      <AppCard>
        <View style={styles.cardContent}>
          <AppTextField label="Buscar" value={query} onChangeText={onChangeQuery} placeholder="Digite para filtrar" autoCapitalize="none" />

          {items.length === 0 ? (
            <Text style={[styles.emptyHint, { color: palette.mutedText }]}>{emptyHint}</Text>
          ) : (
            <View style={styles.list}>
              {items.map((item) => {
                const subtitle = renderSubtitle ? renderSubtitle(item) : '';
                return (
                  <Pressable
                    key={getKey(item)}
                    onPress={() => onSelect(item)}
                    style={({ pressed }) => [
                      styles.listRow,
                      {
                        borderColor: palette.border,
                        backgroundColor: pressed ? palette.background : palette.card,
                      },
                    ]}>
                    <Text style={[styles.listTitle, { color: palette.text }]} numberOfLines={1}>
                      {renderTitle(item)}
                    </Text>
                    {subtitle ? (
                      <Text style={[styles.listSubtitle, { color: palette.mutedText }]} numberOfLines={2}>
                        {subtitle}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          )}

          {actionLabel && onAction ? (
            <View style={styles.modalActions}>
              <AppButton label={actionLabel} variant="secondary" onPress={onAction} />
            </View>
          ) : null}
        </View>
      </AppCard>
    </ModalScaffold>
  );
}

function useBootstrapData({
  setIsLoading,
  setLoadError,
  setStatusMessage,
  setTutors,
  setPets,
  setVets,
  setResponsaveis,
  setCriadoPorUsuarioId,
}: {
  setIsLoading: (value: boolean) => void;
  setLoadError: (value: string | null) => void;
  setStatusMessage: (value: string | null) => void;
  setTutors: (value: Tutor[] | ((prev: Tutor[]) => Tutor[])) => void;
  setPets: (value: Pet[] | ((prev: Pet[]) => Pet[])) => void;
  setVets: (value: Vet[] | ((prev: Vet[]) => Vet[])) => void;
  setResponsaveis: (value: Responsavel[] | ((prev: Responsavel[]) => Responsavel[])) => void;
  setCriadoPorUsuarioId: (value: number | null) => void;
}) {
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      setStatusMessage(null);
      try {
        const [tutoresRes, pacientesRes, veterinariosRes, responsaveisRes, usuariosRes] = await Promise.all([
          apiJson<ApiListResponse<Tutor>>('/api/tutores?limit=500&ativo=true'),
          apiJson<ApiListResponse<Pet>>('/api/pacientes?limit=500&ativo=true'),
          apiJson<ApiListResponse<Vet>>('/api/veterinarios?limit=500&ativo=true'),
          apiJson<ApiListResponse<Responsavel>>('/api/responsaveis?limit=500&ativo=true'),
          apiJson<ApiListResponse<{ id: number }>>('/api/usuarios?limit=1&ativo=true'),
        ]);

        if (cancelled) return;

        setTutors(tutoresRes.items ?? []);
        setPets(pacientesRes.items ?? []);
        setVets(veterinariosRes.items ?? []);
        setResponsaveis(responsaveisRes.items ?? []);
        setCriadoPorUsuarioId(usuariosRes.items?.[0]?.id ?? null);

        setStatusMessage(`Dados carregados do banco (${API_BASE_URL}).`);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Erro ao carregar dados.';
        Alert.alert('Erro', message);
        setLoadError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [setCriadoPorUsuarioId, setIsLoading, setLoadError, setPets, setResponsaveis, setStatusMessage, setTutors, setVets]);
}

function useResetProfessionalSelectionOnTypeChange({
  type,
  setSelectedVetId,
  setSelectedResponsavelId,
}: {
  type: AppointmentUiType;
  setSelectedVetId: (value: number | null) => void;
  setSelectedResponsavelId: (value: number | null) => void;
}) {
  useEffect(() => {
    if (type === 'VET') {
      setSelectedResponsavelId(null);
      return;
    }
    setSelectedVetId(null);
  }, [type, setSelectedResponsavelId, setSelectedVetId]);
}

function openProfessionalSelectModal({
  type,
  setVetSelectOpen,
  setResponsavelSelectOpen,
}: {
  type: AppointmentUiType;
  setVetSelectOpen: (value: boolean) => void;
  setResponsavelSelectOpen: (value: boolean) => void;
}) {
  if (type === 'VET') {
    setVetSelectOpen(true);
    return;
  }
  setResponsavelSelectOpen(true);
}

function buildDayBoundsLocalIso(isoDate: string): { startIso: string; endIso: string } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const yyyy = Number(match[1]);
  const mm = Number(match[2]);
  const dd = Number(match[3]);
  const start = new Date(yyyy, mm - 1, dd, 0, 0, 0, 0);
  const end = new Date(yyyy, mm - 1, dd, 23, 59, 59, 999);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

function toHHMMFromIsoDateTime(value: string): string | null {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function SchedulingScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const [type, setType] = useState<AppointmentUiType>('VET');
  const [scheduleDateIso, setScheduleDateIso] = useState('');
  const [scheduleTimeHHMM, setScheduleTimeHHMM] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [vets, setVets] = useState<Vet[]>([]);
  const [responsaveis, setResponsaveis] = useState<Responsavel[]>([]);

  const [criadoPorUsuarioId, setCriadoPorUsuarioId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [selectedTutorId, setSelectedTutorId] = useState<number | null>(null);
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
  const [selectedVetId, setSelectedVetId] = useState<number | null>(null);
  const [selectedResponsavelId, setSelectedResponsavelId] = useState<number | null>(null);

  const [tutorModalOpen, setTutorModalOpen] = useState(false);
  const [petModalOpen, setPetModalOpen] = useState(false);
  const [vetModalOpen, setVetModalOpen] = useState(false);
  const [responsavelModalOpen, setResponsavelModalOpen] = useState(false);

  const [tutorSelectOpen, setTutorSelectOpen] = useState(false);
  const [petSelectOpen, setPetSelectOpen] = useState(false);
  const [vetSelectOpen, setVetSelectOpen] = useState(false);
  const [responsavelSelectOpen, setResponsavelSelectOpen] = useState(false);

  const [petSexoSelectOpen, setPetSexoSelectOpen] = useState(false);
  const [petSexoQuery, setPetSexoQuery] = useState('');
  const [petEspecieSelectOpen, setPetEspecieSelectOpen] = useState(false);
  const [petEspecieQuery, setPetEspecieQuery] = useState('');
  const [petNascimentoCalendarOpen, setPetNascimentoCalendarOpen] = useState(false);

  const [scheduleDateCalendarOpen, setScheduleDateCalendarOpen] = useState(false);
  const [scheduleTimeSelectOpen, setScheduleTimeSelectOpen] = useState(false);
  const [scheduleTimeQuery, setScheduleTimeQuery] = useState('');

  const [takenScheduleTimes, setTakenScheduleTimes] = useState<Set<string>>(() => new Set());

  const [tutorSelectMode, setTutorSelectMode] = useState<'schedule' | 'petDraft'>('schedule');
  const [returnToPetAfterTutorSelect, setReturnToPetAfterTutorSelect] = useState(false);

  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const minAllowedTimeForSelectedDate = useMemo(() => {
    if (!scheduleDateIso) return null;
    return getMinAllowedScheduleTimeForIsoDate(scheduleDateIso);
  }, [scheduleDateIso]);

  const scheduleTimeDisabledReason = useMemo(() => {
    if (!scheduleDateIso) return 'Selecione uma data primeiro.';
    if (type === 'VET' && !selectedVetId) return 'Selecione um(a) veterinário(a) primeiro.';
    if (type !== 'VET' && !selectedResponsavelId) return 'Selecione um responsável primeiro.';
    if (!minAllowedTimeForSelectedDate) return 'Sem horários disponíveis para essa data.';
    return null;
  }, [minAllowedTimeForSelectedDate, scheduleDateIso, selectedResponsavelId, selectedVetId, type]);

  const scheduleTimeDisabled = useMemo(
    () => Boolean(scheduleTimeDisabledReason),
    [scheduleTimeDisabledReason]
  );

  const scheduleTimePlaceholder = useMemo(() => {
    if (!scheduleDateIso) return 'Selecione a data primeiro';
    if (type === 'VET' && !selectedVetId) return 'Selecione o(a) veterinário(a) primeiro';
    if (type !== 'VET' && !selectedResponsavelId) return 'Selecione o responsável primeiro';
    if (!minAllowedTimeForSelectedDate) return 'Sem horários disponíveis (escolha outra data)';
    return 'Toque para selecionar (07:00 a 18:00)';
  }, [minAllowedTimeForSelectedDate, scheduleDateIso, selectedResponsavelId, selectedVetId, type]);

  const petBirthdateIsDisabled = useMemo(() => {
    return (isoDate: string) => compareIsoDate(isoDate, todayIso) > 0;
  }, [todayIso]);

  const scheduleDateIsDisabled = useMemo(() => {
    return (isoDate: string) => {
      if (compareIsoDate(isoDate, todayIso) < 0) return true;
      if (!isWeekdayIsoDate(isoDate)) return true;
      if (isoDate === todayIso) return getMinAllowedScheduleTimeForIsoDate(isoDate) === null;
      return false;
    };
  }, [todayIso]);

  useEffect(() => {
    if (!scheduleDateIso) return;

    const minTime = getMinAllowedScheduleTimeForIsoDate(scheduleDateIso);
    if (!minTime) {
      if (scheduleTimeHHMM) setScheduleTimeHHMM('');
      return;
    }

    if (scheduleTimeHHMM && scheduleTimeHHMM < minTime) {
      setScheduleTimeHHMM('');
    }
  }, [scheduleDateIso, scheduleTimeHHMM]);

  useEffect(() => {
    if (!scheduleDateIso) {
      setTakenScheduleTimes(new Set());
      return;
    }

    const bounds = buildDayBoundsLocalIso(scheduleDateIso);
    if (!bounds) {
      setTakenScheduleTimes(new Set());
      return;
    }

    const dayBounds = bounds;

    const professionalId = type === 'VET' ? selectedVetId : selectedResponsavelId;
    if (!professionalId) {
      setTakenScheduleTimes(new Set());
      return;
    }

    let cancelled = false;
    async function loadTaken() {
      try {
        const params = new URLSearchParams();
        params.set('limit', '200');
        params.set('inicioGte', dayBounds.startIso);
        params.set('inicioLte', dayBounds.endIso);
        if (type === 'VET') params.set('veterinarioId', String(professionalId));
        else params.set('responsavelId', String(professionalId));

        const res = await apiJson<ApiListResponse<{ inicio: string }>>(`/api/agendamentos?${params.toString()}`);
        if (cancelled) return;
        const times = new Set(
          (res.items ?? [])
            .map((it) => toHHMMFromIsoDateTime(it.inicio))
            .filter((t) => t !== null)
        );
        setTakenScheduleTimes(times);
      } catch {
        if (!cancelled) setTakenScheduleTimes(new Set());
      }
    }

    loadTaken();
    return () => {
      cancelled = true;
    };
  }, [scheduleDateIso, selectedResponsavelId, selectedVetId, type]);

  useEffect(() => {
    if (!scheduleTimeHHMM) return;
    if (takenScheduleTimes.has(scheduleTimeHHMM)) setScheduleTimeHHMM('');
  }, [scheduleTimeHHMM, takenScheduleTimes]);

  useResetProfessionalSelectionOnTypeChange({ type, setSelectedVetId, setSelectedResponsavelId });

  useBootstrapData({
    setIsLoading,
    setLoadError,
    setStatusMessage,
    setTutors,
    setPets,
    setVets,
    setResponsaveis,
    setCriadoPorUsuarioId,
  });

  const [tutorQuery, setTutorQuery] = useState('');
  const [petQuery, setPetQuery] = useState('');
  const [vetQuery, setVetQuery] = useState('');
  const [responsavelQuery, setResponsavelQuery] = useState('');

  const filteredPetSexoOptions = useMemo(
    () => filterOptionsByLabel(PET_SEXO_OPTIONS, petSexoQuery),
    [petSexoQuery]
  );

  const filteredPetEspecieOptions = useMemo(
    () => filterOptionsByLabel(PET_ESPECIE_OPTIONS, petEspecieQuery),
    [petEspecieQuery]
  );

  const [tutorDraft, setTutorDraft] = useState<TutorDraft>({
    nome: '',
    email: '',
    telefone: '',
    documento: '',
    endereco: '',
  });

  const [petDraft, setPetDraft] = useState<PetDraft>({
    nome: '',
    tutorId: null,
    especie: '',
    raca: '',
    sexo: 'NAO_INFORMADO',
    nascimento: '',
  });

  const [vetDraft, setVetDraft] = useState<VetDraft>({
    nome: '',
    crmv: '',
    email: '',
    telefone: '',
  });

  const [responsavelDraft, setResponsavelDraft] = useState<ResponsavelDraft>({
    nome: '',
    email: '',
    telefone: '',
  });

  const selectedTutor = useMemo(
    () => (selectedTutorId ? tutors.find((t) => t.id === selectedTutorId) ?? null : null),
    [selectedTutorId, tutors]
  );

  useEffect(() => {
    setPhone(selectedTutor?.telefone ?? '');
  }, [selectedTutor]);

  const selectedPet = useMemo(
    () => (selectedPetId ? pets.find((p) => p.id === selectedPetId) ?? null : null),
    [selectedPetId, pets]
  );

  const selectedVet = useMemo(
    () => (selectedVetId ? vets.find((v) => v.id === selectedVetId) ?? null : null),
    [selectedVetId, vets]
  );

  const selectedResponsavel = useMemo(
    () => (selectedResponsavelId ? responsaveis.find((r) => r.id === selectedResponsavelId) ?? null : null),
    [selectedResponsavelId, responsaveis]
  );

  const petsForSelectedTutor = useMemo(() => getPetsForTutor(pets, selectedTutorId), [pets, selectedTutorId]);

  const petSelectPlaceholder = useMemo(
    () => getPetSelectPlaceholder(selectedTutorId, petsForSelectedTutor.length),
    [selectedTutorId, petsForSelectedTutor.length]
  );

  const petSelectEmptyHint = useMemo(
    () => getPetSelectEmptyHint(selectedTutorId, petsForSelectedTutor.length),
    [selectedTutorId, petsForSelectedTutor.length]
  );

  const filteredTutors = useMemo(() => filterTutorsList(tutors, tutorQuery), [tutors, tutorQuery]);

  const filteredPets = useMemo(
    () => filterPetsList(petsForSelectedTutor, petQuery),
    [petsForSelectedTutor, petQuery]
  );

  const filteredVets = useMemo(() => filterVetsList(vets, vetQuery), [vets, vetQuery]);

  const filteredResponsaveis = useMemo(
    () => filterResponsaveisList(responsaveis, responsavelQuery),
    [responsaveis, responsavelQuery]
  );

  const filteredScheduleTimeOptions = useMemo(
    () => {
      const filtered = filterOptionsByLabel(TIME_OPTIONS, scheduleTimeQuery);
      if (!scheduleDateIso) return filtered;
      const allowed = filterScheduleTimeOptionsForDate(filtered, scheduleDateIso);
      return allowed.filter((opt) => !takenScheduleTimes.has(opt.value));
    },
    [scheduleTimeQuery, scheduleDateIso, takenScheduleTimes]
  );

  const canSubmit = useMemo(
    () =>
      computeCanSubmit(
        type,
        selectedTutorId,
        selectedPetId,
        scheduleDateIso,
        scheduleTimeHHMM,
        selectedVetId,
        selectedResponsavelId
      ),
    [type, selectedTutorId, selectedPetId, scheduleDateIso, scheduleTimeHHMM, selectedVetId, selectedResponsavelId]
  );

  const typeLabel = getTypeLabel(type);

  const professionalSelectUi = useMemo(
    () =>
      getProfessionalSelectUi({
        type,
        vetsCount: vets.length,
        responsaveisCount: responsaveis.length,
        selectedVetName: selectedVet?.nome ?? null,
        selectedResponsavelName: selectedResponsavel?.nome ?? null,
      }),
    [type, vets.length, responsaveis.length, selectedVet?.nome, selectedResponsavel?.nome]
  );

  const handleClearAgendamento = () => {
    setType('VET');
    setScheduleDateIso('');
    setScheduleTimeHHMM('');
    setSelectedTutorId(null);
    setSelectedPetId(null);
    setSelectedVetId(null);
    setSelectedResponsavelId(null);
    setPhone('');
    setNotes('');
  };

  const handleCreateAgendamento = () =>
    createAgendamentoFromState({
      selectedPetId,
      criadoPorUsuarioId,
      type,
      selectedVetId,
      selectedResponsavelId,
      scheduleDateIso,
      scheduleTimeHHMM,
      notes,
      setIsLoading,
      setStatusMessage,
      onSuccess: handleClearAgendamento,
    });

  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Agendamento</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Crie um novo atendimento (salvo no banco)</Text>
      </View>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Cadastros</Text>
          <Text style={[styles.hint, { color: palette.mutedText }]}>Abrir modais de cadastro rápido (UI).</Text>
          <View style={styles.actionsLeft}>
            <AppButton
              label="Cadastrar tutor"
              variant="secondary"
              onPress={() => {
                setTutorSelectMode('schedule');
                setReturnToPetAfterTutorSelect(false);
                setTutorModalOpen(true);
              }}
            />
            <AppButton label="Cadastrar pet" variant="secondary" onPress={() => setPetModalOpen(true)} />
            <AppButton label="Cadastrar veterinário" variant="secondary" onPress={() => setVetModalOpen(true)} />
            <AppButton label="Cadastrar responsável" variant="secondary" onPress={() => setResponsavelModalOpen(true)} />
          </View>
          <LoadStatusLines
            palette={palette}
            apiBaseUrl={API_BASE_URL}
            isLoading={isLoading}
            loadError={loadError}
            statusMessage={statusMessage}
          />
        </View>
      </AppCard>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Tipo de atendimento</Text>
          <View style={styles.chips}>
            <AppChip label="Veterinário" selected={type === 'VET'} onPress={() => setType('VET')} />
            <AppChip label="Banho" selected={type === 'BANHO'} onPress={() => setType('BANHO')} />
            <AppChip label="Tosa" selected={type === 'TOSA'} onPress={() => setType('TOSA')} />
          </View>

          <View style={styles.row}>
            <View style={styles.field}>
              <SelectField
                label="Data"
                value={scheduleDateIso ? formatDateOnlyBR(scheduleDateIso) : undefined}
                placeholder="Toque para escolher no calendário"
                onPress={() => setScheduleDateCalendarOpen(true)}
              />
            </View>
            <View style={styles.field}>
              <SelectField
                label="Hora"
                value={scheduleTimeHHMM || undefined}
                placeholder={scheduleTimePlaceholder}
                onPress={() => {
                  if (scheduleTimeDisabledReason) {
                    Alert.alert('Indisponível', scheduleTimeDisabledReason);
                    return;
                  }
                  setScheduleTimeQuery('');
                  setScheduleTimeSelectOpen(true);
                }}
                disabled={scheduleTimeDisabled}
              />
            </View>
          </View>

          {scheduleDateIso && !minAllowedTimeForSelectedDate ? (
            <Text style={[styles.hint, { color: palette.mutedText }]}>
              Sem horários disponíveis para a data selecionada. Escolha outra data.
            </Text>
          ) : null}
        </View>
      </AppCard>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Paciente</Text>
          <SelectField
            label="Tutor(a)"
            value={selectedTutor?.nome}
            placeholder={tutors.length === 0 ? 'Cadastre um tutor acima' : 'Toque para selecionar'}
            onPress={() => {
              setTutorSelectMode('schedule');
              setTutorSelectOpen(true);
            }}
            disabled={tutors.length === 0}
          />
          <SelectField
            label="Pet"
            value={selectedPet ? `${selectedPet.nome} (${selectedPet.especie})` : undefined}
            placeholder={petSelectPlaceholder}
            onPress={() => setPetSelectOpen(true)}
            disabled={!selectedTutorId || petsForSelectedTutor.length === 0}
          />
          <AppTextField
            label="Telefone"
            value={phone}
            onChangeText={() => {
              // read-only
            }}
            placeholder={selectedTutor ? '(preenchido automaticamente)' : 'Selecione um tutor'}
            keyboardType="phone-pad"
            maxLength={15}
            editable={false}
          />
        </View>
      </AppCard>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Profissional e observações</Text>
          <SelectField
            label={professionalSelectUi.label}
            value={professionalSelectUi.value}
            placeholder={professionalSelectUi.placeholder}
            onPress={() => openProfessionalSelectModal({ type, setVetSelectOpen, setResponsavelSelectOpen })}
            disabled={professionalSelectUi.disabled}
          />
          <AppTextField label="Observações" value={notes} onChangeText={setNotes} placeholder={`Detalhes para ${typeLabel.toLowerCase()}`} autoCapitalize="sentences" />
        </View>
      </AppCard>

      <View style={styles.actions}>
        <AppButton
          label="Criar agendamento"
          onPress={handleCreateAgendamento}
          disabled={!canSubmit}
        />
        <AppButton
          label="Limpar"
          variant="secondary"
          onPress={handleClearAgendamento}
        />
      </View>

      <ModalScaffold
        visible={tutorModalOpen}
        title="Cadastrar tutor"
        onClose={() => {
          setTutorModalOpen(false);
          if (returnToPetAfterTutorSelect) {
            setReturnToPetAfterTutorSelect(false);
            setPetModalOpen(true);
          }
        }}>
        <AppCard>
          <View style={styles.cardContent}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Dados do tutor</Text>
            <AppTextField
              label="Nome*"
              value={tutorDraft.nome}
              onChangeText={(t) => setTutorDraft((prev) => ({ ...prev, nome: t }))}
              placeholder="Ex.: Carla Souza"
              autoCapitalize="words"
            />
            <AppTextField
              label="E-mail"
              value={tutorDraft.email}
              onChangeText={(t) => setTutorDraft((prev) => ({ ...prev, email: t.trim() }))}
              placeholder="ex.: carla@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <AppTextField
              label="Telefone"
              value={tutorDraft.telefone}
              onChangeText={(t) => setTutorDraft((prev) => ({ ...prev, telefone: maskPhoneBR(t) }))}
              placeholder="(99) 99999-9999"
              keyboardType="phone-pad"
              maxLength={15}
            />
            <AppTextField
              label="Documento"
              value={tutorDraft.documento}
              onChangeText={(t) => setTutorDraft((prev) => ({ ...prev, documento: t.trim() }))}
              placeholder="CPF/CNPJ (opcional)"
              autoCapitalize="characters"
            />
            <AppTextField
              label="Endereço"
              value={tutorDraft.endereco}
              onChangeText={(t) => setTutorDraft((prev) => ({ ...prev, endereco: t }))}
              placeholder="Rua, número, bairro"
              autoCapitalize="words"
            />

            <View style={styles.modalActions}>
              <AppButton
                label="Salvar tutor"
                disabled={tutorDraft.nome.trim().length === 0}
                onPress={async () => {
                  try {
                    setIsLoading(true);
                    const res = await apiJson<ApiItemResponse<Tutor>>('/api/tutores', {
                      method: 'POST',
                      body: JSON.stringify({
                        nome: tutorDraft.nome,
                        email: tutorDraft.email,
                        telefone: tutorDraft.telefone,
                        documento: tutorDraft.documento,
                        endereco: tutorDraft.endereco,
                      }),
                    });

                    const newTutor = res.item;
                    setTutors((prev) => [newTutor, ...prev]);

                    if (tutorSelectMode === 'petDraft') {
                      setPetDraft((prev) => ({ ...prev, tutorId: newTutor.id }));
                      if (returnToPetAfterTutorSelect) {
                        setReturnToPetAfterTutorSelect(false);
                        setPetModalOpen(true);
                      }
                    } else {
                      setSelectedTutorId(newTutor.id);
                      setPhone(newTutor.telefone ?? '');
                    }

                    setTutorDraft({ nome: '', email: '', telefone: '', documento: '', endereco: '' });
                    setTutorModalOpen(false);
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Erro ao salvar tutor.';
                    Alert.alert('Erro', message);
                  } finally {
                    setIsLoading(false);
                  }
                }}
              />
              <AppButton
                label="Limpar"
                variant="secondary"
                onPress={() =>
                  setTutorDraft({ nome: '', email: '', telefone: '', documento: '', endereco: '' })
                }
              />
            </View>
          </View>
        </AppCard>
      </ModalScaffold>

      <ModalScaffold visible={petModalOpen} title="Cadastrar pet" onClose={() => setPetModalOpen(false)}>
        <AppCard>
          <View style={styles.cardContent}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Dados do pet</Text>
            <SelectField
              label="Tutor(a)*"
              value={petDraft.tutorId ? tutors.find((t) => t.id === petDraft.tutorId)?.nome : undefined}
              placeholder={tutors.length === 0 ? 'Cadastre um tutor primeiro' : 'Toque para selecionar'}
              onPress={() => {
                setTutorSelectMode('petDraft');
                setReturnToPetAfterTutorSelect(true);
                setPetModalOpen(false);
                setTutorSelectOpen(true);
              }}
              disabled={tutors.length === 0}
            />
            <AppTextField
              label="Nome*"
              value={petDraft.nome}
              onChangeText={(t) => setPetDraft((prev) => ({ ...prev, nome: t }))}
              placeholder="Ex.: Luna"
              autoCapitalize="words"
            />
            <SelectField
              label="Espécie*"
              value={petDraft.especie ? PET_ESPECIE_OPTIONS.find((o) => o.value === petDraft.especie)?.label : undefined}
              placeholder="Toque para selecionar"
              onPress={() => {
                setPetEspecieQuery('');
                setPetEspecieSelectOpen(true);
              }}
            />
            <AppTextField
              label="Raça"
              value={petDraft.raca}
              onChangeText={(t) => setPetDraft((prev) => ({ ...prev, raca: t }))}
              placeholder="Ex.: SRD"
              autoCapitalize="words"
            />
            <SelectField
              label="Sexo"
              value={PET_SEXO_OPTIONS.find((o) => o.value === petDraft.sexo)?.label}
              placeholder="Toque para selecionar"
              onPress={() => {
                setPetSexoQuery('');
                setPetSexoSelectOpen(true);
              }}
            />
            <SelectField
              label="Nascimento"
              value={petDraft.nascimento ? formatDateOnlyBR(petDraft.nascimento) : undefined}
              placeholder="Toque para escolher no calendário"
              onPress={() => setPetNascimentoCalendarOpen(true)}
            />

            <View style={styles.modalActions}>
              {statusMessage ? (
                <Text style={[styles.hint, { color: palette.mutedText }]}>{statusMessage}</Text>
              ) : null}
              <AppButton
                label="Salvar pet"
                disabled={
                  !petDraft.tutorId ||
                  petDraft.nome.trim().length === 0 ||
                  petDraft.especie.trim().length === 0
                }
                onPress={async () => {
                  try {
                    if (!petDraft.tutorId) return;

                    const nascimentoNorm = normalizeDateOnlyInput(petDraft.nascimento);
                    if (petDraft.nascimento.trim().length > 0 && !nascimentoNorm) {
                      setStatusMessage('Nascimento inválido. Use DD/MM/AAAA ou AAAA-MM-DD.');
                      return;
                    }

                    if (nascimentoNorm && compareIsoDate(nascimentoNorm, getTodayIsoDate()) > 0) {
                      setStatusMessage('Nascimento não pode ser no futuro.');
                      Alert.alert('Erro', 'Nascimento não pode ser no futuro.');
                      return;
                    }

                    setIsLoading(true);
                    const res = await apiJson<ApiItemResponse<Pet>>('/api/pacientes', {
                      method: 'POST',
                      body: JSON.stringify({
                        tutorId: petDraft.tutorId,
                        nome: petDraft.nome,
                        especie: petDraft.especie,
                        raca: petDraft.raca,
                        sexo: petDraft.sexo,
                        nascimento: nascimentoNorm,
                      }),
                    });

                    const newPet = res.item;
                    setPets((prev) => [newPet, ...prev]);
                    setSelectedTutorId(newPet.tutorId);
                    setSelectedPetId(newPet.id);
                    setPetDraft({ nome: '', tutorId: null, especie: '', raca: '', sexo: 'NAO_INFORMADO', nascimento: '' });
                    setPetModalOpen(false);
                    setStatusMessage('Pet salvo no banco.');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Erro ao salvar pet.';
                    setStatusMessage(`Erro ao salvar pet: ${message}`);
                    Alert.alert('Erro', message);
                  } finally {
                    setIsLoading(false);
                  }
                }}
              />
              <AppButton
                label="Limpar"
                variant="secondary"
                onPress={() =>
                  setPetDraft({
                    nome: '',
                    tutorId: null,
                    especie: '',
                    raca: '',
                    sexo: 'NAO_INFORMADO',
                    nascimento: '',
                  })
                }
              />
            </View>
          </View>
        </AppCard>
      </ModalScaffold>

      <CalendarModal
        visible={petNascimentoCalendarOpen}
        title="Selecionar nascimento"
        selectedDate={petDraft.nascimento ? normalizeDateOnlyInput(petDraft.nascimento) : null}
        isDateDisabled={petBirthdateIsDisabled}
        disabledMessage="Nascimento não pode ser no futuro."
        onSelectDate={(isoDate) => {
          setPetDraft((prev) => ({ ...prev, nascimento: isoDate }));
          setPetNascimentoCalendarOpen(false);
        }}
        onClear={() => {
          setPetDraft((prev) => ({ ...prev, nascimento: '' }));
          setPetNascimentoCalendarOpen(false);
        }}
        onClose={() => setPetNascimentoCalendarOpen(false)}
      />

      <CalendarModal
        visible={scheduleDateCalendarOpen}
        title="Selecionar data do agendamento"
        selectedDate={scheduleDateIso || null}
        isDateDisabled={scheduleDateIsDisabled}
        disabledMessage="Selecione um dia útil a partir de hoje (com horários disponíveis)."
        onSelectDate={(isoDate) => {
          if (!isWeekdayIsoDate(isoDate)) {
            Alert.alert('Indisponível', 'O estabelecimento funciona apenas de segunda a sexta.');
            return;
          }
          setScheduleDateIso(isoDate);
          setScheduleTimeHHMM('');
          setScheduleDateCalendarOpen(false);
        }}
        onClear={() => {
          setScheduleDateIso('');
          setScheduleTimeHHMM('');
          setScheduleDateCalendarOpen(false);
        }}
        onClose={() => setScheduleDateCalendarOpen(false)}
      />

      <SelectListModal<OptionItem<string>>
        visible={scheduleTimeSelectOpen}
        title="Selecionar horário"
        query={scheduleTimeQuery}
        onChangeQuery={setScheduleTimeQuery}
        items={filteredScheduleTimeOptions}
        getKey={(item) => item.value}
        renderTitle={(item) => item.label}
        onSelect={(item) => {
          setScheduleTimeHHMM(item.value);
          setScheduleTimeSelectOpen(false);
        }}
        onClose={() => setScheduleTimeSelectOpen(false)}
        emptyHint="Nenhum horário encontrado."
      />

      <ModalScaffold
        visible={vetModalOpen}
        title="Cadastrar veterinário"
        onClose={() => setVetModalOpen(false)}>
        <AppCard>
          <View style={styles.cardContent}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Dados do veterinário</Text>
            <AppTextField
              label="Nome*"
              value={vetDraft.nome}
              onChangeText={(t) => setVetDraft((prev) => ({ ...prev, nome: t }))}
              placeholder="Ex.: Dra. Ana Ribeiro"
              autoCapitalize="words"
            />
            <AppTextField
              label="CRMV"
              value={vetDraft.crmv}
              onChangeText={(t) => setVetDraft((prev) => ({ ...prev, crmv: t.trim().toUpperCase() }))}
              placeholder="Ex.: SP-12345"
              autoCapitalize="characters"
            />
            <AppTextField
              label="Email"
              value={vetDraft.email}
              onChangeText={(t) => setVetDraft((prev) => ({ ...prev, email: t.trim() }))}
              placeholder="ex.: vet@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <AppTextField
              label="Telefone"
              value={vetDraft.telefone}
              onChangeText={(t) => setVetDraft((prev) => ({ ...prev, telefone: maskPhoneBR(t) }))}
              placeholder="(11) 99999-9999"
              keyboardType="phone-pad"
            />

            <View style={styles.modalActions}>
              <AppButton
                label="Salvar veterinário"
                disabled={vetDraft.nome.trim().length === 0}
                onPress={async () => {
                  try {
                    setIsLoading(true);
                    const res = await apiJson<ApiItemResponse<Vet>>('/api/veterinarios', {
                      method: 'POST',
                      body: JSON.stringify({
                        nome: vetDraft.nome,
                        crmv: vetDraft.crmv,
                        email: vetDraft.email,
                        telefone: vetDraft.telefone,
                      }),
                    });

                    const newVet = res.item;
                    setVets((prev) => [newVet, ...prev]);
                    setSelectedVetId(newVet.id);
                    setVetDraft({ nome: '', crmv: '', email: '', telefone: '' });
                    setVetModalOpen(false);
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Erro ao salvar veterinário.';
                    Alert.alert('Erro', message);
                  } finally {
                    setIsLoading(false);
                  }
                }}
              />
              <AppButton
                label="Limpar"
                variant="secondary"
                onPress={() => setVetDraft({ nome: '', crmv: '', email: '', telefone: '' })}
              />
            </View>
          </View>
        </AppCard>
      </ModalScaffold>

      <ModalScaffold
        visible={responsavelModalOpen}
        title="Cadastrar responsável (banho/tosa)"
        onClose={() => setResponsavelModalOpen(false)}>
        <AppCard>
          <View style={styles.cardContent}>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>Dados do responsável</Text>
            <AppTextField
              label="Nome*"
              value={responsavelDraft.nome}
              onChangeText={(t) => setResponsavelDraft((prev) => ({ ...prev, nome: t }))}
              placeholder="Ex.: João da Silva"
              autoCapitalize="words"
            />
            <AppTextField
              label="Email"
              value={responsavelDraft.email}
              onChangeText={(t) => setResponsavelDraft((prev) => ({ ...prev, email: t.trim() }))}
              placeholder="ex.: responsavel@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <AppTextField
              label="Telefone"
              value={responsavelDraft.telefone}
              onChangeText={(t) => setResponsavelDraft((prev) => ({ ...prev, telefone: maskPhoneBR(t) }))}
              placeholder="(11) 99999-9999"
              keyboardType="phone-pad"
            />

            <View style={styles.modalActions}>
              <AppButton
                label="Salvar responsável"
                disabled={responsavelDraft.nome.trim().length === 0}
                onPress={async () => {
                  try {
                    setIsLoading(true);
                    const res = await apiJson<ApiItemResponse<Responsavel>>('/api/responsaveis', {
                      method: 'POST',
                      body: JSON.stringify({
                        nome: responsavelDraft.nome,
                        email: responsavelDraft.email,
                        telefone: responsavelDraft.telefone,
                      }),
                    });

                    const newResp = res.item;
                    setResponsaveis((prev) => [newResp, ...prev]);
                    setSelectedResponsavelId(newResp.id);
                    setResponsavelDraft({ nome: '', email: '', telefone: '' });
                    setResponsavelModalOpen(false);
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Erro ao salvar responsável.';
                    Alert.alert('Erro', message);
                  } finally {
                    setIsLoading(false);
                  }
                }}
              />
              <AppButton
                label="Limpar"
                variant="secondary"
                onPress={() => setResponsavelDraft({ nome: '', email: '', telefone: '' })}
              />
            </View>
          </View>
        </AppCard>
      </ModalScaffold>

      {/* Selector modals must render after cadastro modals so they stay on top when both are open. */}
      <SelectListModal<Tutor>
        visible={tutorSelectOpen}
        title="Selecionar tutor"
        query={tutorQuery}
        onChangeQuery={setTutorQuery}
        items={filteredTutors}
        getKey={(t) => String(t.id)}
        renderTitle={(t) => t.nome}
        renderSubtitle={(t) => [t.telefone, t.email].filter(Boolean).join(' • ')}
        emptyHint={tutors.length === 0 ? 'Nenhum tutor cadastrado.' : 'Nenhum tutor encontrado para a busca.'}
        actionLabel="Cadastrar novo tutor"
        onAction={() => {
          setTutorSelectOpen(false);
          setTutorModalOpen(true);
        }}
        onClose={() => {
          setTutorSelectOpen(false);
          if (returnToPetAfterTutorSelect) {
            setReturnToPetAfterTutorSelect(false);
            setPetModalOpen(true);
          }
        }}
        onSelect={(t) => {
          if (tutorSelectMode === 'petDraft') {
            setPetDraft((prev) => ({ ...prev, tutorId: t.id }));
            setTutorSelectOpen(false);
            if (returnToPetAfterTutorSelect) {
              setReturnToPetAfterTutorSelect(false);
              setPetModalOpen(true);
            }
            return;
          }

          setSelectedTutorId(t.id);
          setTutorSelectOpen(false);
          setPhone(t.telefone);
          setSelectedPetId(reconcileSelectedPetId(pets, selectedPetId, t.id));
        }}
      />

      <SelectListModal<Pet>
        visible={petSelectOpen}
        title="Selecionar pet"
        query={petQuery}
        onChangeQuery={setPetQuery}
        items={filteredPets}
        getKey={(p) => String(p.id)}
        renderTitle={(p) => p.nome}
        renderSubtitle={(p) => [p.especie, p.raca].filter(Boolean).join(' • ')}
        emptyHint={petSelectEmptyHint}
        actionLabel="Cadastrar novo pet"
        onAction={() => {
          setPetSelectOpen(false);
          setPetModalOpen(true);
          setPetDraft((prev) => ({ ...prev, tutorId: selectedTutorId }));
        }}
        onClose={() => setPetSelectOpen(false)}
        onSelect={(p) => {
          setSelectedPetId(p.id);
          setPetSelectOpen(false);
        }}
      />

      <SelectListModal<Vet>
        visible={vetSelectOpen}
        title="Selecionar veterinário"
        query={vetQuery}
        onChangeQuery={setVetQuery}
        items={filteredVets}
        getKey={(v) => String(v.id)}
        renderTitle={(v) => v.nome}
        renderSubtitle={(v) => [v.crmv, v.telefone, v.email].filter(Boolean).join(' • ')}
        emptyHint={vets.length === 0 ? 'Nenhum veterinário cadastrado.' : 'Nenhum veterinário encontrado para a busca.'}
        actionLabel="Cadastrar novo veterinário"
        onAction={() => {
          setVetSelectOpen(false);
          setVetModalOpen(true);
        }}
        onClose={() => setVetSelectOpen(false)}
        onSelect={(v) => {
          setSelectedVetId(v.id);
          setVetSelectOpen(false);
        }}
      />

      <SelectListModal<Responsavel>
        visible={responsavelSelectOpen}
        title="Selecionar responsável"
        query={responsavelQuery}
        onChangeQuery={setResponsavelQuery}
        items={filteredResponsaveis}
        getKey={(r) => String(r.id)}
        renderTitle={(r) => r.nome}
        renderSubtitle={(r) => [r.telefone, r.email].filter(Boolean).join(' • ')}
        emptyHint={responsaveis.length === 0 ? 'Nenhum responsável cadastrado.' : 'Nenhum responsável encontrado para a busca.'}
        actionLabel="Cadastrar novo responsável"
        onAction={() => {
          setResponsavelSelectOpen(false);
          setResponsavelModalOpen(true);
        }}
        onClose={() => setResponsavelSelectOpen(false)}
        onSelect={(r) => {
          setSelectedResponsavelId(r.id);
          setResponsavelSelectOpen(false);
        }}
      />

      <SelectListModal<OptionItem<'MACHO' | 'FEMEA' | 'NAO_INFORMADO'>>
        visible={petSexoSelectOpen}
        title="Selecionar sexo"
        query={petSexoQuery}
        onChangeQuery={setPetSexoQuery}
        items={filteredPetSexoOptions}
        getKey={(o) => o.value}
        renderTitle={(o) => o.label}
        emptyHint="Nenhuma opção encontrada."
        onClose={() => setPetSexoSelectOpen(false)}
        onSelect={(o) => {
          setPetDraft((prev) => ({ ...prev, sexo: o.value }));
          setPetSexoSelectOpen(false);
        }}
      />

      <SelectListModal<OptionItem<'CACHORRO' | 'GATO' | 'PASSARINHO'>>
        visible={petEspecieSelectOpen}
        title="Selecionar espécie"
        query={petEspecieQuery}
        onChangeQuery={setPetEspecieQuery}
        items={filteredPetEspecieOptions}
        getKey={(o) => o.value}
        renderTitle={(o) => o.label}
        emptyHint="Nenhuma opção encontrada."
        onClose={() => setPetEspecieSelectOpen(false)}
        onSelect={(o) => {
          setPetDraft((prev) => ({ ...prev, especie: o.value }));
          setPetEspecieSelectOpen(false);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 12,
    maxWidth: 980,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 13,
  },
  cardContent: {
    gap: 12,
  },
  selectContainer: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    opacity: 0.9,
  },
  selectInput: {
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row',
  },
  selectText: {
    fontSize: 14,
    flexShrink: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
  },
  hint: {
    marginTop: -6,
    fontSize: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  calendarTitle: {
    fontSize: 14,
    fontWeight: '800',
    flexShrink: 1,
    textTransform: 'capitalize',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  calendarDow: {
    width: '13.2%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  calendarCell: {
    width: '13.2%',
    height: 38,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarCellText: {
    fontSize: 13,
    fontWeight: '700',
  },
  field: {
    minWidth: 180,
    flexGrow: 1,
    flexBasis: 240,
  },
  actions: {
    marginTop: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-end',
  },
  actionsLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-start',
  },
  modalRoot: {
    flex: 1,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  modalClose: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  modalCloseText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalContent: {
    gap: 12,
    maxWidth: 980,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: 24,
  },
  list: {
    gap: 10,
  },
  listRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  listSubtitle: {
    fontSize: 12,
  },
  emptyHint: {
    fontSize: 12,
  },
  modalActions: {
    marginTop: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-end',
  },
});
