import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Minister {
  name: string;
  designation: string;
  image: string;
  link?: string;
}

export interface QuickLink {
  title: string;
  link: string;
  icon: string;
}

@Component({
  selector: 'app-ministry',
  imports: [RouterLink],
  templateUrl: './ministry.html',
  styleUrl: './ministry.css',
})
export class Ministry {
  readonly aboutTitle = 'Directorate of Forensic Science Services';
  readonly aboutDescription =
    'The Directorate of Forensic Science services (DFSS) was created in the year 2002 by Ministry of Home Affairs, Govt. of India, after bifurcation from BPR&D, based on the recommendations of National Human Rights Commission and Padmanabhaiah Committee on Police Reforms. The Gazette notification to this effect was issued by MHA vide its Order no. 25011/41/2001-GPA.II/PM-II on December 31, 2002. It is headed by Director-cum-Chief Forensic Scientist. It has six Central Forensic Science Laboratories under its control located at Chandigarh, Kolkata, Hyderabad, Pune, Guwahati and Bhopal';
  readonly missionTitle = 'Mission Statement of DFSS.';
  readonly missionDescription =
    'The Mission statement of the Directorate of Forensic Science Services is to render "High quality and credible forensic services" to justice delivery system.';

  readonly quickLinks: QuickLink[] = [
    { title: 'Our Team', link: '/our-team', icon: 'team' },
    { title: 'Our Organisations', link: '/organizational-structure', icon: 'organisations' },
    // { title: 'Our Performance', link: '#', icon: 'performance' },
  ];

  readonly ministers: Minister[] = [
    {
      name: 'Director-Cum-Chief Forensic Scientist, DFSS HQs',
      designation: "Message",
      image: 'assets/images/cfs.jpg',
      link: '/message',
    },
    // {
    //   name: 'Shri Nityanand Rai',
    //   designation: "HON'BLE MINISTER OF STATE (HOME)",
    //   image: 'assets/images/nityanand-rai.png',
    //   link: '#',
    // },
    // {
    //   name: 'Shri Bandi Sanjay Kumar',
    //   designation: "HON'BLE MINISTER OF STATE (HOME)",
    //   image: 'assets/images/bandi-sanjay.png',
    //   link: '#',
    // },
  ];
}
