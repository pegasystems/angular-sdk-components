import { ChangeDetectionStrategy, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { hasModifierKey } from '@angular/cdk/keycodes';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

let nextId = 0;

/**
 * Info button that opens a field's contextual help in a popover.
 */
@Component({
  selector: 'app-additional-info',
  templateUrl: './additional-info.component.html',
  styleUrls: ['./additional-info.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { '[class.psdk-additional-info-inline-host]': 'inline' },
  imports: [A11yModule, OverlayModule, MatButtonModule, MatIconModule]
})
export class AdditionalInfoComponent {
  @Input() content = '';
  @Input() label = '';
  // Compact size, for use next to label text
  @Input() inline = false;

  @ViewChild('trigger', { read: ElementRef }) private trigger: ElementRef<HTMLButtonElement>;

  @ViewChild('panel')
  set panel(panel: ElementRef<HTMLElement> | undefined) {
    panel?.nativeElement.focus({ preventScroll: true });
  }

  isOpen = false;
  headingId = `psdk-additional-info-heading-${nextId++}`;
  heading = PCore.getLocaleUtils().getLocaleValue('Additional info', 'CosmosFields');
  closeLabel = PCore.getLocaleUtils().getLocaleValue('Close', 'CosmosFields');

  positions: ConnectedPosition[] = [
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom' },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' }
  ];

  toggle(event: Event): void {
    // Otherwise the surrounding mat-form-field handles the click and, for example, opens its mat-select
    event.stopPropagation();
    this.isOpen = !this.isOpen;
  }

  close(): void {
    this.isOpen = false;
    this.trigger.nativeElement.focus();
  }

  onOutsideClick(event: MouseEvent): void {
    // Clicks on the trigger are handled by toggle(). Focus is left on whatever the user clicked.
    if (!this.trigger.nativeElement.contains(event.target as Node)) {
      this.isOpen = false;
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !hasModifierKey(event)) {
      event.preventDefault();
      this.close();
    }
  }
}
