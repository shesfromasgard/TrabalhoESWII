export type UserProfile = 'RECEPCAO' | 'ADMIN';

export type AuthUser = {
  id: number;
  nome: string;
  email: string;
  perfil: UserProfile;
  ativo: boolean;
};
