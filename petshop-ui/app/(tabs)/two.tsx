import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppChip } from '@/components/ui/AppChip';
import { AppTextField } from '@/components/ui/AppTextField';
import { maskDateBR, maskPhoneBR, maskTimeHHMM } from '@/features/reception/inputMasks';

type AppointmentUiType = 'VET' | 'BANHO' | 'TOSA';

export default function SchedulingScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const [type, setType] = useState<AppointmentUiType>('VET');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [patientName, setPatientName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [professionalName, setProfessionalName] = useState('');
  const [notes, setNotes] = useState('');

  const canSubmit = useMemo(() => {
    return (
      patientName.trim().length > 0 &&
      ownerName.trim().length > 0 &&
      date.trim().length > 0 &&
      time.trim().length > 0 &&
      professionalName.trim().length > 0
    );
  }, [patientName, ownerName, date, time, professionalName]);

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
          <AppTextField label="Nome do pet" value={patientName} onChangeText={setPatientName} placeholder="Ex.: Luna" autoCapitalize="words" />
          <AppTextField label="Tutor(a)" value={ownerName} onChangeText={setOwnerName} placeholder="Ex.: Carla Souza" autoCapitalize="words" />
          <AppTextField
            label="Telefone"
            value={phone}
            onChangeText={(t) => setPhone(maskPhoneBR(t))}
            placeholder="(99) 99999-9999"
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>
      </AppCard>

      <AppCard>
        <View style={styles.cardContent}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Profissional e observações</Text>
          <AppTextField
            label={type === 'VET' ? 'Veterinário(a)' : 'Responsável'}
            value={professionalName}
            onChangeText={setProfessionalName}
            placeholder={type === 'VET' ? 'Ex.: Dra. Ana Ribeiro' : 'Ex.: João (Tosa)'}
            autoCapitalize="words"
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
            setPatientName('');
            setOwnerName('');
            setPhone('');
            setProfessionalName('');
            setNotes('');
          }}
        />
      </View>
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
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
});
