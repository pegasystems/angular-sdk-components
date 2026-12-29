import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdditionalInfoComponent } from './additional-info.component';

describe('AdditionalInfoComponent', () => {
  let fixture: ComponentFixture<AdditionalInfoComponent>;
  let trigger: HTMLButtonElement;
  let originalPCore: any;

  const getPanel = () => document.querySelector<HTMLElement>('.psdk-additional-info-panel');
  const clickTrigger = () => {
    trigger.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    originalPCore = (window as any).PCore;
    (window as any).PCore = { getLocaleUtils: () => ({ getLocaleValue: (value: string) => value }) };

    TestBed.configureTestingModule({ imports: [AdditionalInfoComponent] });
    fixture = TestBed.createComponent(AdditionalInfoComponent);
    fixture.componentRef.setInput('label', 'Name');
    fixture.componentRef.setInput('content', '<b>Help</b><img src="data:," onerror="alert(1)">');
    fixture.detectChanges();
    trigger = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => {
    fixture.destroy();
    (window as any).PCore = originalPCore;
  });

  it('opens a focused popover with sanitized HTML', () => {
    expect(trigger.getAttribute('aria-label')).toBe('Additional info - Name');

    clickTrigger();

    expect(document.activeElement).toBe(getPanel());
    expect(getPanel()?.querySelector('b')?.textContent).toBe('Help');
    expect(getPanel()?.querySelector('img')?.hasAttribute('onerror')).toBeFalse();
  });

  it('does not pass the click on to the surrounding form field', () => {
    const onClick = jasmine.createSpy('onClick');
    fixture.nativeElement.addEventListener('click', onClick);

    clickTrigger();

    expect(onClick).not.toHaveBeenCalled();
  });

  it('closes on Escape and returns focus to the button', () => {
    clickTrigger();

    getPanel()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(getPanel()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on an outside click without taking focus from the clicked element', () => {
    const input = document.body.appendChild(document.createElement('input'));
    clickTrigger();

    input.focus();
    input.click();
    fixture.detectChanges();

    expect(getPanel()).toBeNull();
    expect(document.activeElement).toBe(input);
    input.remove();
  });
});
