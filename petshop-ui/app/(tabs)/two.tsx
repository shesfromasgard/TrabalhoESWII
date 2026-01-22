import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppChip } from '@/components/ui/AppChip';
import { AppTextField } from '@/components/ui/AppTextField';
import { maskDateBR, maskPhoneBR, maskTimeHHMM } from '@/features/reception/inputMasks';

type AppointmentUiType = 'VET' | 'BANHO' | 'TOSA';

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
  crmv: string;
  especialidade: string;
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
  especie: string;
  raca: string;
  sexo: string;
  nascimento: string;
};

type VetDraft = {
  nome: string;
  crmv: string;
  especialidade: string;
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

export default function SchedulingScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const [type, setType] = useState<AppointmentUiType>('VET');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [vets, setVets] = useState<Vet[]>([]);

  const [tutorSeq, setTutorSeq] = useState(1);
  const [petSeq, setPetSeq] = useState(1);
  const [vetSeq, setVetSeq] = useState(1);

  const [selectedTutorId, setSelectedTutorId] = useState<number | null>(null);
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null);
  const [selectedVetId, setSelectedVetId] = useState<number | null>(null);

  const [tutorModalOpen, setTutorModalOpen] = useState(false);
  const [petModalOpen, setPetModalOpen] = useState(false);
  const [vetModalOpen, setVetModalOpen] = useState(false);

  const [tutorSelectOpen, setTutorSelectOpen] = useState(false);
  const [petSelectOpen, setPetSelectOpen] = useState(false);
  const [vetSelectOpen, setVetSelectOpen] = useState(false);

  const [tutorQuery, setTutorQuery] = useState('');
  const [petQuery, setPetQuery] = useState('');
  const [vetQuery, setVetQuery] = useState('');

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
    sexo: '',
    nascimento: '',
  });

  const [vetDraft, setVetDraft] = useState<VetDraft>({
    nome: '',
    crmv: '',
    especialidade: '',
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

  const petsForSelectedTutor = useMemo(() => {
    if (!selectedTutorId) return [];
    return pets.filter((p) => p.tutorId === selectedTutorId);
  }, [pets, selectedTutorId]);

  const petSelectPlaceholder = useMemo(
    () => getPetSelectPlaceholder(selectedTutorId, petsForSelectedTutor.length),
    [selectedTutorId, petsForSelectedTutor.length]
  );

  const petSelectEmptyHint = useMemo(
    () => getPetSelectEmptyHint(selectedTutorId, petsForSelectedTutor.length),
    [selectedTutorId, petsForSelectedTutor.length]
  );

  const filteredTutors = useMemo(() => {
    const q = normalizeText(tutorQuery);
    if (!q) return tutors;
    return tutors.filter((t) => {
      const hay = normalizeText([t.nome, t.email, t.telefone].filter(Boolean).join(' '));
      return hay.includes(q);
    });
  }, [tutors, tutorQuery]);

  const filteredPets = useMemo(() => {
    const base = petsForSelectedTutor;
    const q = normalizeText(petQuery);
    if (!q) return base;
    return base.filter((p) => normalizeText([p.nome, p.especie, p.raca].filter(Boolean).join(' ')).includes(q));
  }, [petsForSelectedTutor, petQuery]);

  const filteredVets = useMemo(() => {
    const q = normalizeText(vetQuery);
    if (!q) return vets;
    return vets.filter((v) => normalizeText([v.nome, v.crmv, v.especialidade].filter(Boolean).join(' ')).includes(q));
  }, [vets, vetQuery]);

  const canSubmit = useMemo(() => {
    return (
      Boolean(selectedTutorId) &&
      Boolean(selectedPetId) &&
      date.trim().length > 0 &&
      time.trim().length > 0 &&
      Boolean(selectedVetId)
    );
  }, [selectedTutorId, selectedPetId, date, time, selectedVetId]);

  let typeLabel = 'Veterinário';
  if (type === 'BANHO') {
    typeLabel = 'Banho';
  } else if (type === 'TOSA') {
    typeLabel = 'Tosa';
  }

  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Agendamento</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Crie um novo atendimento (somente UI)</Text>
      </View>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Cadastros</Text>
          <Text style={[styles.hint, { color: palette.mutedText }]}>Abrir modais de cadastro rápido (UI).</Text>
          <View style={styles.actionsLeft}>
            <AppButton label="Cadastrar tutor" variant="secondary" onPress={() => setTutorModalOpen(true)} />
            <AppButton label="Cadastrar pet" variant="secondary" onPress={() => setPetModalOpen(true)} />
            <AppButton label="Cadastrar veterinário" variant="secondary" onPress={() => setVetModalOpen(true)} />
          </View>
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
              <AppTextField
                label="Data"
                value={date}
                onChangeText={(t) => setDate(maskDateBR(t))}
                placeholder="dd/mm/aaaa"
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
            <View style={styles.field}>
              <AppTextField
                label="Hora"
                value={time}
                onChangeText={(t) => setTime(maskTimeHHMM(t))}
                placeholder="hh:mm"
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
          </View>
        </View>
      </AppCard>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Paciente</Text>
          <SelectField
            label="Tutor(a)"
            value={selectedTutor?.nome}
            placeholder={tutors.length === 0 ? 'Cadastre um tutor acima' : 'Toque para selecionar'}
            onPress={() => setTutorSelectOpen(true)}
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
            label={type === 'VET' ? 'Veterinário(a)' : 'Responsável'}
            value={selectedVet?.nome}
            placeholder={vets.length === 0 ? 'Cadastre um veterinário acima' : 'Toque para selecionar'}
            onPress={() => setVetSelectOpen(true)}
            disabled={vets.length === 0}
          />
          <AppTextField label="Observações" value={notes} onChangeText={setNotes} placeholder={`Detalhes para ${typeLabel.toLowerCase()}`} autoCapitalize="sentences" />
        </View>
      </AppCard>

      <View style={styles.actions}>
        <AppButton
          label="Criar agendamento"
          onPress={() => {
            // Somente UI: não envia nem salva.
          }}
          disabled={!canSubmit}
        />
        <AppButton
          label="Limpar"
          variant="secondary"
          onPress={() => {
            setType('VET');
            setDate('');
            setTime('');
            setSelectedTutorId(null);
            setSelectedPetId(null);
            setSelectedVetId(null);
            setPhone('');
            setNotes('');
          }}
        />
      </View>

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
        onClose={() => setTutorSelectOpen(false)}
        onSelect={(t) => {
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
        renderSubtitle={(v) => [v.crmv, v.especialidade].filter(Boolean).join(' • ')}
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

      <ModalScaffold
        visible={tutorModalOpen}
        title="Cadastrar tutor"
        onClose={() => {
          setTutorModalOpen(false);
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
                onPress={() => {
                  const nextId = tutorSeq;
                  const newTutor: Tutor = {
                    id: nextId,
                    nome: tutorDraft.nome.trim(),
                    email: tutorDraft.email.trim(),
                    telefone: tutorDraft.telefone,
                    documento: tutorDraft.documento.trim(),
                    endereco: tutorDraft.endereco.trim(),
                  };

                  setTutors((prev) => [newTutor, ...prev]);
                  setTutorSeq((prev) => prev + 1);
                  setSelectedTutorId(newTutor.id);
                  setPhone(newTutor.telefone);
                  setTutorDraft({ nome: '', email: '', telefone: '', documento: '', endereco: '' });
                  setTutorModalOpen(false);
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
            <AppTextField
              label="Espécie*"
              value={petDraft.especie}
              onChangeText={(t) => setPetDraft((prev) => ({ ...prev, especie: t }))}
              placeholder="Ex.: Cão"
              autoCapitalize="words"
            />
            <AppTextField
              label="Raça"
              value={petDraft.raca}
              onChangeText={(t) => setPetDraft((prev) => ({ ...prev, raca: t }))}
              placeholder="Ex.: SRD"
              autoCapitalize="words"
            />
            <AppTextField
              label="Sexo (M/F)"
              value={petDraft.sexo}
              onChangeText={(t) => setPetDraft((prev) => ({ ...prev, sexo: t.trim().toUpperCase().slice(0, 1) }))}
              placeholder="M ou F"
              autoCapitalize="characters"
              maxLength={1}
            />
            <AppTextField
              label="Nascimento (AAAA-MM-DD)"
              value={petDraft.nascimento}
              onChangeText={(t) => setPetDraft((prev) => ({ ...prev, nascimento: t.trim() }))}
              placeholder="2020-05-10"
              autoCapitalize="none"
              maxLength={10}
            />

            <View style={styles.modalActions}>
              <AppButton
                label="Salvar pet"
                disabled={
                  !petDraft.tutorId ||
                  petDraft.nome.trim().length === 0 ||
                  petDraft.especie.trim().length === 0
                }
                onPress={() => {
                  if (!petDraft.tutorId) return;

                  const nextId = petSeq;
                  const newPet: Pet = {
                    id: nextId,
                    tutorId: petDraft.tutorId,
                    nome: petDraft.nome.trim(),
                    especie: petDraft.especie.trim(),
                    raca: petDraft.raca.trim(),
                    sexo: petDraft.sexo.trim(),
                    nascimento: petDraft.nascimento.trim(),
                  };

                  setPets((prev) => [newPet, ...prev]);
                  setPetSeq((prev) => prev + 1);
                  setSelectedTutorId(newPet.tutorId);
                  setSelectedPetId(newPet.id);
                  setPetDraft({ nome: '', tutorId: null, especie: '', raca: '', sexo: '', nascimento: '' });
                  setPetModalOpen(false);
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
                    sexo: '',
                    nascimento: '',
                  })
                }
              />
            </View>
          </View>
        </AppCard>
      </ModalScaffold>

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
              label="Especialidade"
              value={vetDraft.especialidade}
              onChangeText={(t) => setVetDraft((prev) => ({ ...prev, especialidade: t }))}
              placeholder="Ex.: Dermatologia"
              autoCapitalize="words"
            />

            <View style={styles.modalActions}>
              <AppButton
                label="Salvar veterinário"
                disabled={vetDraft.nome.trim().length === 0}
                onPress={() => {
                  const nextId = vetSeq;
                  const newVet: Vet = {
                    id: nextId,
                    nome: vetDraft.nome.trim(),
                    crmv: vetDraft.crmv.trim(),
                    especialidade: vetDraft.especialidade.trim(),
                  };

                  setVets((prev) => [newVet, ...prev]);
                  setVetSeq((prev) => prev + 1);
                  setSelectedVetId(newVet.id);
                  setVetDraft({ nome: '', crmv: '', especialidade: '' });
                  setVetModalOpen(false);
                }}
              />
              <AppButton
                label="Limpar"
                variant="secondary"
                onPress={() => setVetDraft({ nome: '', crmv: '', especialidade: '' })}
              />
            </View>
          </View>
        </AppCard>
      </ModalScaffold>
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
