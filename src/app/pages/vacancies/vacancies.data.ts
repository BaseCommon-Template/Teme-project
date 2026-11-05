export interface VacancyItem {
  id: string;
  title: string;
  desc: string;
  date: string;
  pdf: string;
  size: string;
  isNew?: boolean;
  category?: string;
}

export const VACANCY_CAUTION_NOTICE = `Caution: This is to notify to the general public that some unscrupulous persons are unauthorizedly using the name of Directorate of Forensic Science Services and its logo and posing themselves as employees, representatives, agents of DFSS with ulterior motive to earn wrongful gain and/or cheat the prospective job seekers and students and are fraudulently offering jobs online through certain websites. DFSS bears no responsibility for amounts being deposited / withdrawn therefrom in response to such fake offers. Please check the authenticity of the job/offer on DFSS website or through employment news.`;

export const VACANCIES_DATA: VacancyItem[] = [
  {
    "id": "dfss-vac-1",
    "title": "Advertisement for filling up of the post of UDC on deputation basis in CFSL Bhopal",
    "desc": "Advertisement for filling up of the post of Upper Division Clerk (UDC) on deputation basis in CFSL, Bhopal under the Directorate of Forensic Science Services (DFSS), New Delhi.",
    "date": "15.01.2026",
    "pdf": 'assets/pdfs/Bhopal UDC 2026.pdf',
    "size": "1.80 MB",
    "isNew": true,
    "category": "Deputation"
  },
  {
    "id": "dfss-vac-2",
    "title": "Addendum to Notice regarding Personal Talk for Junior & Senior Digital Experts",
    "desc": "Addendum to Notice regarding Personal Talk for the posts of Junior Digital Expert and Senior Digital Expert on contractual basis (1st - 3rd August, 2025).",
    "date": "25.07.2025",
    "pdf": "assets/pdfs/Addendum.pdf",
    "size": "1.50 MB",
    "isNew": true,
    "category": "Personal Talk"
  },
  {
    "id": "dfss-vac-3",
    "title": "Notice for Personal Talk for Junior & Senior Digital Experts (Contractual) at CFSL Delhi",
    "desc": "Notice for Personal Talk for the post of Junior Digital Expert (Contractual) and Senior Digital Expert (Contractual) on August 1-3, 2025 at CFSL Delhi.",
    "date": "25.07.2025",
    "pdf": "assets/pdfs/personal talk cfsl delhi.pdf",
    "size": "1.20 MB",
    "isNew": true,
    "category": "Personal Talk"
  },
  {
    "id": "dfss-vac-4",
    "title": "Notice for Personal Talk for Junior & Senior Digital Experts (Contractual) at CFSL Hyderabad",
    "desc": "Notice for Personal Talk for the post of Junior Digital Expert (Contractual) and Senior Digital Expert (Contractual) on August 1-3, 2025 at CFSL Hyderabad.",
    "date": "25.07.2025",
    "pdf": "assets/pdfs/cfsl hyderabad Dig expert 2025.pdf",
    "size": "1.10 MB",
    "isNew": true,
    "category": "Personal Talk"
  },
  {
    "id": "dfss-vac-5",
    "title": "Advertisement for Deputy Director (Forensic Science) on Deputation / Short Term Contract",
    "desc": "Advertisement for filling up of Deputy Director (Forensic Science) (Group A, Gazetted, Non-Ministerial) on Deputation including Short Term Contract basis under the DFSS, New Delhi.",
    "date": "10.05.2025",
    "pdf": "assets/pdfs/DD(FS)2025.pdf",
    "size": "2.30 MB",
    "isNew": true,
    "category": "Deputation"
  },
  // {
  //   "id": "dfss-vac-6",
  //   "title": "Advertisement for Senior and Junior Digital Forensic Expert in Six NCFLs",
  //   "desc": "Advertisement for filling up of Senior and Junior Digital Forensic Expert in Six National Cyber Forensic Laboratories under DFSS.",
  //   "date": "01.05.2025",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/Digital%20Experts.pdf",
  //   "size": "4.30 MB",
  //   "isNew": false,
  //   "category": "Recruitment"
  // },
  // {
  //   "id": "dfss-vac-7",
  //   "title": "Application for various posts for CFSL Bhopal on deputation basis",
  //   "desc": "Application for various technical and administrative posts for Central Forensic Science Laboratory (CFSL) Bhopal on deputation basis (updated on 23.04.2025).",
  //   "date": "23.04.2025",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/Bhopal%20various%20posts.pdf",
  //   "size": "4.00 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-8",
  //   "title": "Advertisement for Stenographer Gr. I on deputation basis at DFSS HQ, New Delhi",
  //   "desc": "Advertisement for filling up of Stenographer Gr. I (Group B, Non-Gazetted, Ministerial) on deputation basis at Directorate of Forensic Science Services Headquarters, New Delhi.",
  //   "date": "15.01.2025",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/Steno%20Gr%20I2025.pdf",
  //   "size": "1.40 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-9",
  //   "title": "Filling up of one post of Director (CGS Group 'A', Pay Level 13A) at CFSL Delhi",
  //   "desc": "Filling up of one post of Director (CGS Group 'A', Gazetted, Non-Ministerial) in the Pay Level - 13A as per 7th CPC (Scale of Pay 16400-450-20000 as per 5th CPC) on deputation basis at CFSL, Delhi under DFSS (updated on 27.09.2024).",
  //   "date": "27.09.2024",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/director%20cgs%2013a.pdf",
  //   "size": "3.10 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-10",
  //   "title": "Filling up of Deputy Director (Quality Assurance & Quality Control) on Deputation",
  //   "desc": "Filling up of one post of Deputy Director (Quality Assurance and Quality Control) (Group 'A', Gazetted, Non-Ministerial) on deputation including Short Term Contract basis under the Directorate of Forensic Science Services, New Delhi.",
  //   "date": "15.06.2024",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/ddqaqcjun24.pdf",
  //   "size": "2.80 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-11",
  //   "title": "Filling up of post of Assistant (Group 'B', Non-Gazetted, Ministerial) on deputation",
  //   "desc": "Filling up of post of Assistant (Group 'B', Non-Gazetted, Ministerial) on deputation basis under the Directorate of Forensic Science Services, New Delhi.",
  //   "date": "12.04.2024",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/Assistant2024.pdf",
  //   "size": "1.90 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-12",
  //   "title": "Filling up of post of Upper Division Clerk (UDC) on deputation basis",
  //   "desc": "Filling up of post of Upper Division Clerk (Group 'C', Non-Gazetted, Ministerial) on deputation basis under the Directorate of Forensic Science Services, New Delhi.",
  //   "date": "12.04.2024",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/UDC2024.pdf",
  //   "size": "1.70 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-13",
  //   "title": "Filling up of Deputy Director (Quality Assurance & Quality Control) in DFSS",
  //   "desc": "Filling up of one post of Deputy Director (Quality Assurance and Quality Control) (Group 'A', Gazetted, Non-Ministerial) on deputation including Short Term Contract basis under DFSS.",
  //   "date": "20.05.2024",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/DD%20QAQCMay24.pdf",
  //   "size": "2.70 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-14",
  //   "title": "Filling up of Senior Accountant on deputation basis at CFSL Kamrup (Assam)",
  //   "desc": "Filling up of one post of Senior Accountant (Group 'B', Non-Gazetted, Ministerial) on deputation basis at CFSL Kamrup (Assam) under the Directorate of Forensic Science Services cadre.",
  //   "date": "15.11.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/sracccfslassam.pdf",
  //   "size": "1.60 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-15",
  //   "title": "Filling up of four posts of Stenographer Gr. I in Level-6 on deputation basis",
  //   "desc": "Filling up of four posts of Stenographer Gr. I (Group 'B', Non-Gazetted, Ministerial) in Level-6 of Pay Matrix under the Directorate of Forensic Science Services cadre on deputation basis.",
  //   "date": "18.08.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/stenogr12023.pdf",
  //   "size": "1.50 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-16",
  //   "title": "Filling up of eight posts of Assistant in Level-6 on deputation basis",
  //   "desc": "Filling up of eight posts of Assistant (Group 'B', Non-Gazetted, Ministerial) in Level-6 of Pay Matrix under the Directorate of Forensic Science Services cadre on deputation basis.",
  //   "date": "18.08.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/assistant2023.pdf",
  //   "size": "1.80 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-17",
  //   "title": "Filling up of ten posts of Upper Division Clerk in Level-4 on deputation basis",
  //   "desc": "Filling up of ten posts of Upper Division Clerk (Group 'C', Non-Gazetted, Ministerial) in Level-4 of Pay Matrix under the Directorate of Forensic Science Services cadre on deputation basis.",
  //   "date": "18.08.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/udc2023.pdf",
  //   "size": "1.90 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-18",
  //   "title": "Filling up of one post of Senior Accountant on deputation at CFSL Kamrup (Assam)",
  //   "desc": "Filling up of one post of Senior Accountant (Group 'B', Non-Gazetted, Ministerial) on deputation basis at CFSL Kamrup (Assam).",
  //   "date": "10.05.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/sraccassam.pdf",
  //   "size": "1.40 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-19",
  //   "title": "Filling up of 04 posts of Stenographer Gr. I on deputation under DFSS New Delhi",
  //   "desc": "Filling up of 04 posts of Stenographer Gr. I (Group 'B', Non-Gazetted, Ministerial) on deputation basis under the Directorate of Forensic Science Services, MHA, New Delhi.",
  //   "date": "01.03.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/stenogr123.pdf",
  //   "size": "1.50 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-20",
  //   "title": "Filling up of 08 posts of Assistant on deputation basis under DFSS New Delhi",
  //   "desc": "Filling up of 08 posts of Assistant (Group 'B', Non-Gazetted, Ministerial) on deputation basis under the Directorate of Forensic Science Services, MHA, New Delhi.",
  //   "date": "01.03.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/Assistant%202023%208post.pdf",
  //   "size": "1.70 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-21",
  //   "title": "Filling up of 10 posts of Upper Division Clerk (UDC) on deputation under DFSS",
  //   "desc": "Filling up of 10 posts of Upper Division Clerk (Group 'C', Non-Gazetted, Ministerial) on deputation basis under the Directorate of Forensic Science Services, MHA, New Delhi.",
  //   "date": "01.03.2023",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/UDC%202023%2010posts.pdf",
  //   "size": "1.80 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-22",
  //   "title": "Notice for Personal Talk in r/o FACT / FACT Plus (Biological Science Discipline) - 2022",
  //   "desc": "Notice for Personal Talk in respect of FACT / FACT Plus (Biological Science Discipline) - 2022 scheduled from 09 Nov to 16 Nov 2022.",
  //   "date": "09.11.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/bio%203-4.pdf",
  //   "size": "1.20 MB",
  //   "isNew": false,
  //   "category": "Personal Talk"
  // },
  // {
  //   "id": "dfss-vac-23",
  //   "title": "Notice for Personal Talk in r/o FACT / FACT Plus (Physical Science & Forensic Psychology) - 2022",
  //   "desc": "Notice for Personal Talk in respect of FACT / FACT Plus (Physical Science and Forensic Psychology) - 2022 scheduled on 03 Nov to 04 Nov 2022.",
  //   "date": "03.11.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/phy%20and%20psy_merged.pdf",
  //   "size": "1.30 MB",
  //   "isNew": false,
  //   "category": "Personal Talk"
  // },
  // {
  //   "id": "dfss-vac-24",
  //   "title": "Notice for Personal Talk in r/o FACT / FACT Plus (Chemical Science Discipline) - 2022",
  //   "desc": "Notice for Personal Talk in respect of FACT / FACT Plus (Chemical Science Discipline) - 2022 scheduled on 17th Oct to 18th Oct 2022.",
  //   "date": "17.10.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/fact%20chem.pdf",
  //   "size": "1.10 MB",
  //   "isNew": false,
  //   "category": "Personal Talk"
  // },
  // {
  //   "id": "dfss-vac-25",
  //   "title": "Filling up of Senior Accountant on deputation / absorption basis under DFSS",
  //   "desc": "Filling up of the post of Senior Accountant (Group 'B', Non-Gazetted, Ministerial) on deputation/absorption basis under the Directorate of Forensic Science Services, MHA, New Delhi.",
  //   "date": "20.09.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/sr%20acc%20dep.pdf",
  //   "size": "1.50 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-26",
  //   "title": "Notice for Personal Talk in r/o FACT / FACT Plus - 2022",
  //   "desc": "Notice for Personal Talk in respect of FACT / FACT Plus - 2022 scheduled on 15th Sept to 19 Sept 2022.",
  //   "date": "15.09.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/fact%202022.pdf",
  //   "size": "1.20 MB",
  //   "isNew": false,
  //   "category": "Personal Talk"
  // },
  // {
  //   "id": "dfss-vac-27",
  //   "title": "Filling up of Deputy Director (Forensic Science) Level-12 on deputation under DFSS",
  //   "desc": "Filling up of the post of Deputy Director (Forensic Science) (Group 'A', Gazetted, Non-Ministerial) on deputation including short term contract basis in Level-12 of Pay Matrix under the Directorate of Forensic Science Services, MHA, New Delhi.",
  //   "date": "15.07.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/DD%20FS%20Deput.pdf",
  //   "size": "2.40 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-28",
  //   "title": "Filling up of Senior Scientific Officer Gr.I (Forensic Science) on deputation in DFSS",
  //   "desc": "Filling up of one post of Senior Scientific Officer Gr.I (Forensic Science) (Group 'A' Gazetted, Non-Ministerial) on deputation basis in the Directorate of Forensic Science Services, MHA, New Delhi.",
  //   "date": "20.02.2022",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/sso%20fs%20deputation.pdf",
  //   "size": "2.10 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-29",
  //   "title": "Filling up of Seven posts of Assistant in Level-06 under DFSS on deputation / absorption",
  //   "desc": "Filling up of Seven posts of Assistant (Group 'B' Non-Gazetted, Ministerial) in Level-06 under the Directorate of Forensic Science Services cadre on deputation / absorption basis.",
  //   "date": "15.10.2021",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/7%20asstt.pdf",
  //   "size": "1.70 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-30",
  //   "title": "Filling up of three posts of Senior Accountant in Level-07 under DFSS on deputation",
  //   "desc": "Filling up of three posts of Senior Accountant (Group 'B' Non-Gazetted, Ministerial) in Level-07 under the Directorate of Forensic Science Services cadre on deputation basis.",
  //   "date": "15.08.2021",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/sr%20acc%20on%20deput.pdf",
  //   "size": "1.60 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-31",
  //   "title": "Urgent Notice for Personal Talk for the post of Consultant",
  //   "desc": "Urgent Notice for Personal Talk for the post of Consultant on 23-24th March 2021 under DFSS.",
  //   "date": "23.03.2021",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/personal%20talk%20revised%20(1).pdf",
  //   "size": "1.10 MB",
  //   "isNew": false,
  //   "category": "Personal Talk"
  // },
  // {
  //   "id": "dfss-vac-32",
  //   "title": "Filling up of Deputy Director (Quality Assurance & Quality Control) in DFSS Cadre",
  //   "desc": "Filling up of one post of Deputy Director (Quality Assurance & Quality Control) (Group 'A', Gazetted, Non-Ministerial) on deputation including Short Time Contract basis in DFSS Cadre (updated on 02.02.2021).",
  //   "date": "02.02.2021",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/DD%20QA%20QC.pdf",
  //   "size": "2.20 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-33",
  //   "title": "Filling up of seven posts of Staff Car Driver (Ordinary Grade) on deputation / absorption",
  //   "desc": "Filling up of seven posts of Staff Car Driver (Ordinary Grade) on deputation or absorption basis in DFSS Cadre (updated on 11.12.2020).",
  //   "date": "11.12.2020",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/SCD%20on%20DepuAbs.pdf",
  //   "size": "1.50 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-34",
  //   "title": "Filling up of seven posts of U.D.C. on deputation basis in DFSS Cadre",
  //   "desc": "Filling up of seven posts of Upper Division Clerk (U.D.C.) on deputation basis in DFSS Cadre (updated on 04.12.2020).",
  //   "date": "04.12.2020",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/UDC%20Deputation.pdf",
  //   "size": "1.60 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-35",
  //   "title": "Filling up of eight posts of Assistant on deputation basis in DFSS Cadre",
  //   "desc": "Filling up of eight posts of Assistant on deputation basis in DFSS Cadre (updated on 26.12.2019).",
  //   "date": "26.12.2019",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/asstt%20on%20deputation.pdf",
  //   "size": "1.70 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-36",
  //   "title": "Recruitment for the Post of Forensic Consultants in DFSS on contractual basis",
  //   "desc": "Recruitment for the Post of Forensic Consultants in Directorate of Forensic Science Services on contractual basis (updated on 27.09.2019).",
  //   "date": "27.09.2019",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/forensic%20consultant.pdf",
  //   "size": "1.90 MB",
  //   "isNew": false,
  //   "category": "Contractual"
  // },
  // {
  //   "id": "dfss-vac-37",
  //   "title": "Filling up of one post of Staff Car Driver on deputation / absorption at DFSS HQrs",
  //   "desc": "Filling up of one post of Staff Car Driver on deputation / absorption basis in Directorate of Forensic Science Services HQrs (updated on 08.05.2019).",
  //   "date": "08.05.2019",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/scd%20post%20adv.pdf",
  //   "size": "1.30 MB",
  //   "isNew": false,
  //   "category": "Deputation"
  // },
  // {
  //   "id": "dfss-vac-38",
  //   "title": "Examination Notice: F-PACT / F-PACT Plus Exam 2019 of LNJN-NICFS",
  //   "desc": "Official Portal and Notification Link for F-PACT / F-PACT Plus Exam 2019 conducted by LNJN-NICFS (updated on 27.09.2019).",
  //   "date": "27.09.2019",
  //   "pdf": "http://nicfs.gov.in/?page_id=18459",
  //   "size": "Web Link",
  //   "isNew": false,
  //   "category": "Examination"
  // },
  // {
  //   "id": "dfss-vac-39",
  //   "title": "Result of FACT (Forensic Aptitude and Caliber Test) 2018",
  //   "desc": "Official Examination Results of FACT (Forensic Aptitude and Caliber Test) 2018 conducted under DFSS.",
  //   "date": "01.12.2018",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/Fact_Result_2018.pdf",
  //   "size": "1.50 MB",
  //   "isNew": false,
  //   "category": "Examination Result"
  // },
  // {
  //   "id": "dfss-vac-40",
  //   "title": "Result of FACT Plus (Forensic Aptitude and Caliber Test) 2018",
  //   "desc": "Official Examination Results of FACT Plus (Forensic Aptitude and Caliber Test) 2018 qualified candidates.",
  //   "date": "01.12.2018",
  //   "pdf": " https://dfss.mha.gov.in/pdfs/FactPlus_Result_2018.pdf",
  //   "size": "1.60 MB",
  //   "isNew": false,
  //   "category": "Examination Result"
  // }
];
