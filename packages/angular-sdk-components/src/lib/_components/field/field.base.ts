import { Directive, inject, Input, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup, ValidatorFn } from '@angular/forms';

import { AngularPConnectData, AngularPConnectService } from '../../_bridge/angular-pconnect';
import { AdditionalInfoConfig, getAdditionalInfoContent } from '../../_helpers/additional-info-utils';
import { Utils } from '../../_helpers/utils';
import type { PConnFieldProps } from '../../_types/PConnProps.interface';

@Directive()
export class FieldBase implements OnInit, OnDestroy {
  @Input() pConn$: typeof PConnect;
  @Input() formGroup$: FormGroup;

  protected angularPConnect = inject(AngularPConnectService);
  protected utils = inject(Utils);
  protected cdRef = inject(ChangeDetectorRef);

  protected angularPConnectData: AngularPConnectData = {};

  fieldControl: FormControl<any> = new FormControl('', null);
  controlName$: string;
  actionsApi: object;
  propName: string;

  bHasForm$ = true;
  testId: string;
  helperText: string;
  placeholder: string;
  value$: any = '';
  label$ = '';
  hideLabel = false;
  bRequired$ = false;
  bReadonly$ = false;
  bDisabled$ = false;
  bVisible$ = true;
  displayMode$ = '';
  bFieldMessageVisible$ = false;
  fieldMessage = '';
  additionalInfo$ = '';

  private defaultHelperText = '';

  /**
   * Initializes the component, registers with AngularPConnect, and sets up form control.
   */
  ngOnInit(): void {
    // First thing in initialization is registering and subscribing to the AngularPConnect service
    this.angularPConnectData = this.angularPConnect.registerAndSubscribeComponent(this, this.onStateChange.bind(this));
    this.controlName$ = this.angularPConnect.getComponentID(this);

    // call checkAndUpdate
    this.checkAndUpdate();

    if (this.formGroup$) {
      this.formGroup$.addControl(this.controlName$, this.fieldControl);
      this.fieldControl.setValue(this.value$);
      this.bHasForm$ = true;
    } else {
      this.bReadonly$ = true;
      this.bHasForm$ = false;
    }

    this.actionsApi = this.pConn$.getActionsApi();
    this.propName = this.pConn$.getStateProps().value;
  }

  /**
   * Cleans up the component by removing it from the form group and unsubscribing from any observables.
   */
  ngOnDestroy(): void {
    if (this.formGroup$) {
      this.formGroup$.removeControl(this.controlName$);
    }

    if (this.angularPConnectData.unsubscribeFn) {
      this.angularPConnectData.unsubscribeFn();
    }
  }

  // Callback passed when subscribing to store change
  onStateChange() {
    this.checkAndUpdate();
  }

  // Should always check the bridge to see if the component should update itself (re-render)
  checkAndUpdate() {
    const bUpdateSelf = this.angularPConnect.shouldComponentUpdate(this);

    // ONLY call updateSelf when the component should update
    if (bUpdateSelf) {
      this.updateSelf();
    }
  }

  // will be overriden by child components
  updateSelf(): void {}

  /**
   * Updates the component's common properties based on the provided configuration.
   *
   * @param configProps The configuration properties to update.
   */
  protected updateComponentCommonProperties(configProps) {
    // Extract properties from config
    const { testId, label, hideLabel, displayMode = '', helperText, placeholder, required, visibility = true, disabled, readOnly } = configProps;

    // Update component properties
    this.testId = testId;
    this.label$ = label;
    this.hideLabel = hideLabel;
    this.displayMode$ = displayMode;
    this.defaultHelperText = helperText ?? '';
    this.placeholder = placeholder || '';

    // Convert boolean properties
    this.bVisible$ = this.utils.getBooleanValue(visibility);
    this.bRequired$ = this.utils.getBooleanValue(required);
    this.bDisabled$ = this.utils.getBooleanValue(disabled);
    this.bReadonly$ = this.utils.getBooleanValue(readOnly);

    // Enable or disable field control
    this.fieldControl[this.bDisabled$ ? 'disable' : 'enable']();

    this.updateFieldMessage(configProps);
    this.updateAdditionalInfo(configProps);

    // Display error message if validation message exists
    this.displayValidationMessage();
  }

  /**
   * Updates the contextual field message state for fields that support it.
   *
   * @param configProps The resolved field configuration.
   */
  protected updateFieldMessage(configProps: Pick<PConnFieldProps, 'messageConfig' | 'showFieldMessage'>): void {
    const { messageConfig = {}, showFieldMessage } = configProps;
    const isVisible = this.utils.getBooleanValue(messageConfig.visibility);
    const shouldShowFieldMessage = this.utils.getBooleanValue(showFieldMessage) && isVisible && !this.bReadonly$;

    this.bFieldMessageVisible$ = shouldShowFieldMessage;
    this.fieldMessage = shouldShowFieldMessage ? (messageConfig.content ?? '') : '';
    this.updateHelperText();
  }

  /**
   * Updates the contextual help shown for the field.
   *
   * @param configProps The resolved field configuration, with any overrides specific to the field.
   * @param propName The property the help is configured on, when it isn't the property the field is bound to.
   */
  protected updateAdditionalInfo(configProps: AdditionalInfoConfig, propName?: string): void {
    this.additionalInfo$ = getAdditionalInfoContent(this.pConn$, configProps, propName);
  }

  /**
   * Displays the validation message if it exists.
   */
  private displayValidationMessage(): void {
    // A validator (rather than a one-off setErrors) is used so the error survives later
    // updateValueAndValidity() calls, e.g. from setValue() or [formControl]/[required] directive setup.
    if (!this.fieldControl.hasValidator(this.validateMessageValidator)) {
      this.fieldControl.addValidators(this.validateMessageValidator);
    }
    this.fieldControl.updateValueAndValidity({ emitEvent: false });

    if (this.angularPConnectData.validateMessage) {
      this.fieldControl.markAsTouched();
    }
  }

  private readonly validateMessageValidator: ValidatorFn = () => (this.angularPConnectData?.validateMessage ? { message: true } : null);

  private updateHelperText(): void {
    this.helperText = this.bFieldMessageVisible$ ? this.fieldMessage : this.defaultHelperText;
  }

  /**
   * Retrieves the error message for the current field control.
   *
   * @returns The error message, or an empty string if no error is found.
   */
  getErrorMessage() {
    // look for validation messages for json, pre-defined or just an error pushed from workitem (400)
    if (this.fieldControl.hasError('message')) {
      return this.angularPConnectData.validateMessage ?? '';
    }

    if (this.fieldControl.hasError('required')) {
      return 'You must enter a value';
    }

    return this.fieldControl.errors?.toString() ?? '';
  }
}
