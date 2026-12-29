import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export type CardColorTheme =
  | 'violet'
  | 'coral'
  | 'royal'
  | 'orange'
  | 'emerald'
  | 'teal'
  | 'crimson'
  | 'indigo'
  | 'ocean'
  | 'amber'
  | 'rose'
  | 'cobalt'
  | 'pink';

export type HeaderColorTheme =
  | 'hdr-orange'
  | 'hdr-teal'
  | 'hdr-emerald'
  | 'hdr-crimson'
  | 'hdr-indigo'
  | 'hdr-sky'
  | 'hdr-purple';

export interface DashboardCardItem {
  id: string;
  title: string;
  label: string;
  value: string;
  url: string;
  isPortalLink?: boolean;
  theme: CardColorTheme;
  sparkPoints: string;
  sparkFillPoints: string;
}

export interface DashboardSection {
  id: string;
  title: string;
  headerTheme: HeaderColorTheme;
  gridCols: 2 | 3 | 5;
  cards: DashboardCardItem[];
}

const SPARK_A = '0,18 14,14 28,20 42,10 56,16 70,8 84,15 98,6';
const SPARK_A_FILL = '0,28 0,18 14,14 28,20 42,10 56,16 70,8 84,15 98,6 98,28';
const SPARK_B = '0,16 14,20 28,12 42,17 56,9 70,15 84,11 98,14';
const SPARK_B_FILL = '0,28 0,16 14,20 28,12 42,17 56,9 70,15 84,11 98,14 98,28';
const SPARK_C = '0,20 14,13 28,17 42,8 56,14 70,11 84,16 98,7';
const SPARK_C_FILL = '0,28 0,20 14,13 28,17 42,8 56,14 70,11 84,16 98,7 98,28';

@Component({
  selector: 'app-mha-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mha-dashboard.html',
  styleUrl: './mha-dashboard.css',
})
export class MhaDashboardComponent {
  readonly icjsSection: DashboardSection = {
    id: 'icjs-ecosystem',
    title: 'ICJS Ecosystem',
    headerTheme: 'hdr-orange',
    gridCols: 5,
    cards: [
      {
        id: 'e-forensic',
        title: 'e-Forensic',
        label: 'Disposal Rate',
        value: '46.4 %',
        url: 'https://eforensics.gov.in/',
        theme: 'violet',
        sparkPoints: SPARK_A,
        sparkFillPoints: SPARK_A_FILL,
      },
      {
        id: 'e-sakshya',
        title: 'eSakshya',
        label: 'No. of BNS FIRs having eSakshya',
        value: '5227945',
        url: 'https://digitalpolicecitizenservices.gov.in/',
        theme: 'coral',
        sparkPoints: SPARK_B,
        sparkFillPoints: SPARK_B_FILL,
      },
      {
        id: 'e-prison',
        title: 'e-Prison',
        label: 'Inmates inside',
        value: '515340',
        url: 'https://eprisons.nic.in/',
        theme: 'royal',
        sparkPoints: SPARK_C,
        sparkFillPoints: SPARK_C_FILL,
      },
      {
        id: 'pocso',
        title: 'POCSO',
        label: 'No. of FIRs',
        value: '252491',
        url: 'https://ncrb.gov.in/',
        theme: 'orange',
        sparkPoints: SPARK_A,
        sparkFillPoints: SPARK_A_FILL,
      },
      {
        id: 'itsso',
        title: 'ITSSO',
        label: 'No. of FIRs',
        value: '289776',
        url: 'https://ncrb.gov.in/',
        theme: 'emerald',
        sparkPoints: SPARK_B,
        sparkFillPoints: SPARK_B_FILL,
      },
      {
        id: 'nidaan',
        title: 'NIDAAN',
        label: 'No. of NDPS Offenders',
        value: '910589',
        url: 'https://nidaan.ncb.gov.in/',
        theme: 'teal',
        sparkPoints: SPARK_C,
        sparkFillPoints: SPARK_C_FILL,
      },
      {
        id: 'imot',
        title: 'iMoT',
        label: 'Terror Incident Cases',
        value: '30656',
        url: 'https://ncrb.gov.in/',
        theme: 'crimson',
        sparkPoints: SPARK_A,
        sparkFillPoints: SPARK_A_FILL,
      },
      {
        id: 'vvp1',
        title: 'VVP1',
        label: 'Portal',
        value: 'Explore →',
        url: 'https://vvp.mha.gov.in/',
        isPortalLink: true,
        theme: 'indigo',
        sparkPoints: SPARK_B,
        sparkFillPoints: SPARK_B_FILL,
      },
      {
        id: 'icjs',
        title: 'ICJS',
        label: 'Portal',
        value: 'Explore →',
        url: 'https://icjs.gov.in/',
        isPortalLink: true,
        theme: 'ocean',
        sparkPoints: SPARK_C,
        sparkFillPoints: SPARK_C_FILL,
      },
    ],
  };

  readonly pairedSectionRows: [DashboardSection, DashboardSection][] = [
    [
      {
        id: 'governance-admin',
        title: 'Governance and Admin',
        headerTheme: 'hdr-teal',
        gridCols: 2,
        cards: [
          {
            id: 'e-samanvaya',
            title: 'eSamanvaya',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://www.mha.gov.in/',
            isPortalLink: true,
            theme: 'royal',
            sparkPoints: SPARK_A,
            sparkFillPoints: SPARK_A_FILL,
          },
          {
            id: 'e-samiksha',
            title: 'eSamiksha',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://www.esamiksha.gov.in/',
            isPortalLink: true,
            theme: 'teal',
            sparkPoints: SPARK_B,
            sparkFillPoints: SPARK_B_FILL,
          },
          {
            id: 'swagatam',
            title: 'Swagatam',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://swagatam.gov.in/',
            isPortalLink: true,
            theme: 'violet',
            sparkPoints: SPARK_C,
            sparkFillPoints: SPARK_C_FILL,
          },
          {
            id: 'enemy-property',
            title: 'Enemy Property for India',
            label: 'Properties',
            value: '13223',
            url: 'https://enemyproperty.mha.gov.in/',
            theme: 'orange',
            sparkPoints: SPARK_A,
            sparkFillPoints: SPARK_A_FILL,
          },
        ],
      },
      {
        id: 'visa-immigration',
        title: 'Visa and Immigration',
        headerTheme: 'hdr-emerald',
        gridCols: 3,
        cards: [
          {
            id: 'ivfrt',
            title: 'IVFRT',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://indianfrro.gov.in/efrro/',
            isPortalLink: true,
            theme: 'emerald',
            sparkPoints: SPARK_B,
            sparkFillPoints: SPARK_B_FILL,
          },
          {
            id: 'fcra',
            title: 'FCRA',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://fcraonline.gov.in/',
            isPortalLink: true,
            theme: 'indigo',
            sparkPoints: SPARK_C,
            sparkFillPoints: SPARK_C_FILL,
          },
          {
            id: 'limbs',
            title: 'LIMBS',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://www.limbs.gov.in/',
            isPortalLink: true,
            theme: 'amber',
            sparkPoints: SPARK_A,
            sparkFillPoints: SPARK_A_FILL,
          },
          {
            id: 'vvp2',
            title: 'VVP2',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://vvp.mha.gov.in/',
            isPortalLink: true,
            theme: 'ocean',
            sparkPoints: SPARK_B,
            sparkFillPoints: SPARK_B_FILL,
          },
          {
            id: 'foreigners-id',
            title: 'Foreigners Identification',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://indianfrro.gov.in/efrro/',
            isPortalLink: true,
            theme: 'rose',
            sparkPoints: SPARK_C,
            sparkFillPoints: SPARK_C_FILL,
          },
        ],
      },
    ],
    [
      {
        id: 'public-safety',
        title: 'Public Safety',
        headerTheme: 'hdr-crimson',
        gridCols: 2,
        cards: [
          {
            id: 'erss-112',
            title: '112',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://112.gov.in/',
            isPortalLink: true,
            theme: 'coral',
            sparkPoints: SPARK_A,
            sparkFillPoints: SPARK_A_FILL,
          },
          {
            id: 'psara',
            title: 'PSARA',
            label: 'Licence Issued',
            value: '59426',
            url: 'https://www.psara.gov.in/',
            theme: 'violet',
            sparkPoints: SPARK_B,
            sparkFillPoints: SPARK_B_FILL,
          },
        ],
      },
      {
        id: 'international-justice',
        title: 'International Justice',
        headerTheme: 'hdr-indigo',
        gridCols: 2,
        cards: [
          {
            id: 'extradition',
            title: 'Extradition',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://www.mha.gov.in/en/page/extradition-portal',
            isPortalLink: true,
            theme: 'indigo',
            sparkPoints: SPARK_C,
            sparkFillPoints: SPARK_C_FILL,
          },
          {
            id: 'mlat',
            title: 'MLAT',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://www.mea.gov.in/mlatcriminal.htm',
            isPortalLink: true,
            theme: 'cobalt',
            sparkPoints: SPARK_A,
            sparkFillPoints: SPARK_A_FILL,
          },
        ],
      },
    ],
    [
      {
        id: 'awards-welfare',
        title: 'Awards and Welfare Schemes',
        headerTheme: 'hdr-sky',
        gridCols: 2,
        cards: [
          {
            id: 'rashtriya-puraskar',
            title: 'Rashtriya Puraskar',
            label: 'Awards',
            value: '52',
            url: 'https://awards.gov.in/',
            theme: 'orange',
            sparkPoints: SPARK_B,
            sparkFillPoints: SPARK_B_FILL,
          },
        ],
      },
      {
        id: 'cyber-crime',
        title: 'Cyber Crime',
        headerTheme: 'hdr-purple',
        gridCols: 2,
        cards: [
          {
            id: 'cyber-crime-portal',
            title: 'Cyber Crime',
            label: 'Portal',
            value: 'Explore →',
            url: 'https://www.cybercrime.gov.in/',
            isPortalLink: true,
            theme: 'pink',
            sparkPoints: SPARK_C,
            sparkFillPoints: SPARK_C_FILL,
          },
        ],
      },
    ],
  ];
}
