import { Component } from '@angular/core';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { RouterOutlet } from '@angular/router';
import { AnnouncementBar } from '../../components/announcement-bar/announcement-bar';

@Component({
  selector: 'app-main-layout',
  imports: [
    AnnouncementBar,
    Navbar,
    Footer,
    RouterOutlet
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {}
