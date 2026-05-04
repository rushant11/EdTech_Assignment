export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructorName: string;
  instructorAvatar?: string;
  price?: number;
  rating?: number;
};

export type Session = {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
};
