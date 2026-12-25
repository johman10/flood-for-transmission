export type AlertType = 'positive' | 'negative';

export type Alert = {
  id: number;
  message: string;
  type: AlertType;
};
