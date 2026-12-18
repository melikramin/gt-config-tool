import { create } from 'zustand';
import type { ApnData, ServerData, WifiNetworkData, EthSettingsData } from '../lib/parsers';
import type {
  FilterParams,
  MsensParams,
  TiltParams,
  InputParams,
  EncoderParams,
  RsPortParams,
  LlsSettings,
  PumpParams,
  PumpFormatParams,
  UimParams,
  UimxParams,
  EmstopParams,
  TagcfgParams,
  BypassParams,
  PumpsecParams,
  PrinterParams,
  PrinterTextFields,
  CameraParams,
  DateSyncParams,
  PumpScheduleParams,
} from '../lib/commands';

interface SettingsState {
  /** True while readAllSettings is running */
  isReadingAll: boolean;
  /** True while writeAllSettings is running */
  isWritingAll: boolean;
  /**
   * True when the Protocol values in the store came from a loaded template and
   * have not yet been written to the device — the Protocol tab shows them as
   * unsaved edits (Save stays enabled). Cleared automatically whenever protocol
   * settings are (re)read from the device via setProtocolSettings.
   */
  protoDirty: boolean;

  // Server tab
  serverApn: ApnData | null;
  serverData: ServerData | null;

  // Protocol tab
  protoBuf20: Uint8Array | null;
  protoBuf21: Uint8Array | null;

  // WiFi tab
  wifiNetworks: WifiNetworkData[] | null;

  // Ethernet tab (GT-2 family)
  ethSettings: EthSettingsData | null;

  // GPS tab
  gpsFilter: FilterParams | null;
  gpsMsens: MsensParams | null;
  gpsTilt: TiltParams | null;

  // Inputs/Outputs tab
  inputCount: number | null;
  inputs: InputParams[] | null;
  encoder1: EncoderParams | null;
  encoder2: EncoderParams | null;

  // RS Interfaces tab
  rsPorts: RsPortParams[] | null;
  rsAvailable: boolean[] | null;

  // FLS tab
  flsSensors: LlsSettings[] | null;

  // Pumps tab
  pumps: PumpParams[] | null;
  pumpFormats: PumpFormatParams[] | null;

  // Keyboard tab
  keyboardUim: UimParams | null;
  keyboardUimx: UimxParams | null;

  // Security tab
  securityEmstop: EmstopParams | null;
  securityTagcfg: TagcfgParams | null;
  securityBypass: BypassParams | null;
  securityPumpsec: PumpsecParams | null;
  securityDateSync: DateSyncParams | null;
  /** Fueling shifts PMPSCHD1..2; null = not read yet or unsupported by firmware (CE). */
  securitySchedules: PumpScheduleParams[] | null;

  // Printer tab
  printerSettings: PrinterParams | null;
  printerText: PrinterTextFields | null;

  // Camera tab — one entry per slot (0..2), null if not yet read
  cameras: Array<CameraParams | null> | null;

  // Actions
  setIsReadingAll: (v: boolean) => void;
  setIsWritingAll: (v: boolean) => void;
  /** Signal that a template file was just loaded into the store. */
  notifyTemplateLoaded: () => void;
  setServerSettings: (apn: ApnData, server: ServerData) => void;
  setProtocolSettings: (buf20: Uint8Array, buf21: Uint8Array) => void;
  setWifiSettings: (networks: WifiNetworkData[]) => void;
  setEthSettings: (eth: EthSettingsData) => void;
  setGpsSettings: (filter: FilterParams, msens: MsensParams, tilt: TiltParams) => void;
  setInputsSettings: (count: number, inputs: InputParams[], enc1: EncoderParams, enc2: EncoderParams) => void;
  setRsSettings: (ports: RsPortParams[], available: boolean[]) => void;
  setFlsSettings: (sensors: LlsSettings[]) => void;
  setPumpsSettings: (pumps: PumpParams[]) => void;
  setPumpFormats: (formats: PumpFormatParams[]) => void;
  setKeyboardSettings: (uim: UimParams, uimx: UimxParams) => void;
  setSecuritySettings: (emstop: EmstopParams, tagcfg: TagcfgParams, bypass: BypassParams, pumpsec: PumpsecParams) => void;
  setSecurityDateSync: (dateSync: DateSyncParams) => void;
  setSecuritySchedules: (schedules: PumpScheduleParams[] | null) => void;
  setPrinterSettings: (settings: PrinterParams, text: PrinterTextFields) => void;
  setCameras: (cameras: Array<CameraParams | null>) => void;
  clearAll: () => void;
}

const INITIAL: Omit<SettingsState, 'notifyTemplateLoaded' | 'setIsReadingAll' | 'setIsWritingAll' | 'setServerSettings' | 'setProtocolSettings' | 'setWifiSettings' | 'setEthSettings' | 'setGpsSettings' | 'setInputsSettings' | 'setRsSettings' | 'setFlsSettings' | 'setPumpsSettings' | 'setPumpFormats' | 'setKeyboardSettings' | 'setSecuritySettings' | 'setSecurityDateSync' | 'setSecuritySchedules' | 'setPrinterSettings' | 'setCameras' | 'clearAll'> = {
  isReadingAll: false,
  isWritingAll: false,
  protoDirty: false,
  serverApn: null,
  serverData: null,
  protoBuf20: null,
  protoBuf21: null,
  wifiNetworks: null,
  ethSettings: null,
  gpsFilter: null,
  gpsMsens: null,
  gpsTilt: null,
  inputCount: null,
  inputs: null,
  encoder1: null,
  encoder2: null,
  rsPorts: null,
  rsAvailable: null,
  flsSensors: null,
  pumps: null,
  pumpFormats: null,
  keyboardUim: null,
  keyboardUimx: null,
  securityEmstop: null,
  securityTagcfg: null,
  securityBypass: null,
  securityPumpsec: null,
  securityDateSync: null,
  securitySchedules: null,
  printerSettings: null,
  printerText: null,
  cameras: null,
};

export const useSettingsStore = create<SettingsState>((set) => ({
  ...INITIAL,
  setIsReadingAll: (isReadingAll) => set({ isReadingAll }),
  setIsWritingAll: (isWritingAll) => set({ isWritingAll }),
  notifyTemplateLoaded: () => set({ protoDirty: true }),
  setServerSettings: (serverApn, serverData) => set({ serverApn, serverData }),
  // Setting protocol buffers means they now reflect the device (a read/save),
  // so any pending template-loaded state is no longer "unsaved". The template
  // loader re-sets protoDirty afterwards via notifyTemplateLoaded().
  setProtocolSettings: (protoBuf20, protoBuf21) => set({ protoBuf20, protoBuf21, protoDirty: false }),
  setWifiSettings: (wifiNetworks) => set({ wifiNetworks }),
  setEthSettings: (ethSettings) => set({ ethSettings }),
  setGpsSettings: (gpsFilter, gpsMsens, gpsTilt) => set({ gpsFilter, gpsMsens, gpsTilt }),
  setInputsSettings: (inputCount, inputs, encoder1, encoder2) => set({ inputCount, inputs, encoder1, encoder2 }),
  setRsSettings: (rsPorts, rsAvailable) => set({ rsPorts, rsAvailable }),
  setFlsSettings: (flsSensors) => set({ flsSensors }),
  setPumpsSettings: (pumps) => set({ pumps }),
  setPumpFormats: (pumpFormats) => set({ pumpFormats }),
  setKeyboardSettings: (keyboardUim, keyboardUimx) => set({ keyboardUim, keyboardUimx }),
  setSecuritySettings: (securityEmstop, securityTagcfg, securityBypass, securityPumpsec) =>
    set({ securityEmstop, securityTagcfg, securityBypass, securityPumpsec }),
  setSecurityDateSync: (securityDateSync) => set({ securityDateSync }),
  setSecuritySchedules: (securitySchedules) => set({ securitySchedules }),
  setPrinterSettings: (printerSettings, printerText) => set({ printerSettings, printerText }),
  setCameras: (cameras) => set({ cameras }),
  clearAll: () => set(INITIAL),
}));
