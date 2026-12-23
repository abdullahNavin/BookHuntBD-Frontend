const BENGALI_SCRIPT = /[\u0980-\u09FF]/u;

/** Tag Bengali book metadata so assistive technology can select an appropriate voice. */
export function getContentLanguage(value: string | null | undefined): "bn-BD" | undefined {
  return value && BENGALI_SCRIPT.test(value) ? "bn-BD" : undefined;
}
