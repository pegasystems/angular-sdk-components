import type { PConnFieldProps } from '../_types/PConnProps.interface';

export type AdditionalInfoConfig = Partial<Pick<PConnFieldProps, 'label' | 'hideLabel' | 'disabled' | 'additionalInfo' | 'getAdditionalInfo'>>;

const isTrue = (value: unknown): boolean => value === true || (typeof value === 'string' && value.toLowerCase() === 'true');

function getFieldInfo(pConn: typeof PConnect, propName: string): string | undefined {
  // Read from the engine, since the props returned by getConfigProps() don't include the field metadata
  const fieldMetadata: any = pConn.getFieldMetadata(propName);

  if (!Array.isArray(fieldMetadata)) {
    return fieldMetadata?.additionalInformation;
  }

  const className = pConn.getCaseInfo().getClassName();
  const info = fieldMetadata.find(field => field?.classID === className)?.additionalInformation;
  // The engine doesn't resolve paragraph rules for metadata that spans multiple classes
  return info?.startsWith('@PARAGRAPH') ? undefined : info;
}

/**
 * Returns the contextual help (plain text or HTML) to show for a field, or an empty string when there is none.
 * As in Constellation, help is not available for a disabled field or for a field without a visible label.
 *
 * @param pConn The PConnect of the field.
 * @param configProps The resolved field configuration.
 * @param propName The property the help is configured on. Defaults to the property the field is bound to.
 */
export function getAdditionalInfoContent(
  pConn: typeof PConnect,
  configProps: AdditionalInfoConfig,
  propName: string = (pConn.getStateProps() as any)?.value
): string {
  const { label, hideLabel, disabled, additionalInfo, getAdditionalInfo } = configProps;

  if (!label || isTrue(hideLabel) || isTrue(disabled)) {
    return '';
  }

  // Reference fields pass the help of the relationship itself, which takes precedence over that of the underlying property
  return additionalInfo?.content || getAdditionalInfo?.()?.content || getFieldInfo(pConn, propName) || '';
}
