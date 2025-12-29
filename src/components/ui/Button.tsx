import { Button as MuiButton, type ButtonProps as MuiButtonProps } from '@mui/material';

export type ButtonProps = MuiButtonProps;

export default function Button(props: ButtonProps) {
  return <MuiButton {...props} />;
}