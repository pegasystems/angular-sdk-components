// PConnFieldProps extends PConnProps to bring in the common properties that are
// associated with most field components (ex: Dropdown, TextInput, etc.) in the
//  components/field directory
export interface FieldMessageConfig {
  content?: string;
  visibility?: boolean;
}

export interface FieldAdditionalInfo {
  content?: string;
}

export interface PConnFieldProps {
  label: string;
  required: boolean;
  disabled: boolean;
  value?: string;
  validatemessage: string;
  status?: string;
  onChange: any;
  onBlur?: any;
  readOnly: boolean;
  testId: string;
  helperText: string;
  displayMode?: string;
  hideLabel: boolean;
  placeholder?: string;
  visibility?: boolean;
  showFieldMessage?: boolean;
  messageConfig?: FieldMessageConfig;
  // Contextual help supplied by a parent, such as a data reference
  additionalInfo?: FieldAdditionalInfo;
  getAdditionalInfo?: () => FieldAdditionalInfo | undefined;
}
