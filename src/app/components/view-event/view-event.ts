import { Component } from '@angular/core';

@Component({
  selector: 'app-view-event',
  imports: [],
  templateUrl: './view-event.html',
  styleUrl: './view-event.css',
})
export class ViewEvent {
  readonly cautionTitle = 'Caution :';
  readonly cautionNotice =
    'This is to notify to the general public that some unscrupulous persons are unauthorizedly using the name of Directorate of Forensic Science Services and its logo and posing themselves as employees, representatives, agents of DFSS with ulterior motive to earn wrongful gain and/or cheat the prospective job seekers and students and are fraudulently offering jobs online through certain websites. DFSS bears no responsibility for amounts being deposited / withdrawn therefrom in response to such fake offers.';
}
