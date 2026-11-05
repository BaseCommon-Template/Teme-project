import { Component } from '@angular/core';
import { Banner } from '../../components/banner/banner';
import { ViewEvent } from '../../components/view-event/view-event';
import { Ministry } from '../../components/ministry/ministry';
import { KeyOffring } from '../../components/key-offring/key-offring';
import { RecentDocuments } from '../../components/recent-documents/recent-documents';
import { SocialMedia } from '../../components/social-media/social-media';
import { Client } from '../../components/client/client';

@Component({
  selector: 'app-home',
  imports: [
    Banner,
    ViewEvent,
    Ministry,
    KeyOffring,
    RecentDocuments,
    SocialMedia,
    Client,
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
