import { Component, signal, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DocumentsService, DocumentRecord } from '../../services/documents.service';

export interface PersonaItem {
  id: number;
  title: string;
  image: string;
  link: string;
}

export interface ImportantLinkItem {
  title: string;
  link: string;
}

@Component({
  selector: 'app-recent-documents',
  imports: [RouterLink],
  templateUrl: './recent-documents.html',
  styleUrl: './recent-documents.css',
})
export class RecentDocuments implements OnInit {
  private readonly documentsService = inject(DocumentsService);

  readonly currentPersonaIndex = signal<number>(0);

  // Dynamic signals from DocumentsService
  readonly allDocuments = this.documentsService.documents;

  // Recent 4 active documents for the 2x2 grid
  readonly documents = computed(() => {
    return this.allDocuments()
      .filter((doc) => doc.isactive)
      .slice(0, 4)
      .map((doc) => ({
        id: doc.document_autoid,
        category: doc.document_category_name,
        description: doc.document_title || doc.document_description,
        link: doc.link_path,
      }));
  });

  readonly personas: PersonaItem[] = [
    {
      id: 1,
      title: 'For Citizens',
      image: 'assets/images/persona-citizen.png',
      link: '#',
    },
    {
      id: 2,
      title: 'For Businesses',
      image: 'assets/images/persona-citizen.png',
      link: '#',
    },
    {
      id: 3,
      title: 'For Government Employees',
      image: 'assets/images/persona-citizen.png',
      link: '#',
    },
    {
      id: 4,
      title: 'For Foreigners & Tourists',
      image: 'assets/images/persona-citizen.png',
      link: '#',
    },
    {
      id: 5,
      title: 'For Police Personnel',
      image: 'assets/images/persona-citizen.png',
      link: '#',
    },
  ];

  readonly importantLinks: ImportantLinkItem[] = [
    {
      title: 'List of Central Forensic Science Laboratories (CFSLs)',
      link: ' https://dfss.mha.gov.in/pdfs/centralfsls%20updated.docx',
    },
    {
      title: 'List of State Forensic Science Laboratories (SFSLs)',
      link: ' https://dfss.mha.gov.in/pdfs/statefsls.docx',
    },
    {
      title: 'List of State/Regional & Mobile Forensic Units (DMFU)',
      link: ' https://dfss.mha.gov.in/pdfs/list%20of%20sfsl,rfsl%20and%20dmfu.docx',
    },
    {
      title: 'Work Norms 2022 (Turnaround Time)',
      link: ' https://dfss.mha.gov.in/pdfs/turnaround%20time.pdf',
    },
    {
      title: 'Work Norms 2002',
      link: ' https://dfss.mha.gov.in/pdfs/worknorms2002.pdf',
    },
    {
      title: 'Fee Charged by GEQD',
      link: ' https://dfss.mha.gov.in/pdfs/geqd%20fee.pdf',
    },
  ];

  ngOnInit(): void {
    // =======================================================================
    // HERE I WILL CALL THE API:
    // POST /api/Documents/GetDocumentsList
    // =======================================================================
    this.documentsService.getDocumentsList().subscribe();
  }

  nextPersona(): void {
    this.currentPersonaIndex.update((curr) => (curr + 1) % this.personas.length);
  }

  prevPersona(): void {
    this.currentPersonaIndex.update((curr) => (curr - 1 + this.personas.length) % this.personas.length);
  }

  setPersona(index: number): void {
    this.currentPersonaIndex.set(index);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
