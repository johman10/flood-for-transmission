export type AlertType = 'positive' | 'negative';

export type Alert = {
  id: string;
  message: string;
  type: AlertType;
};
