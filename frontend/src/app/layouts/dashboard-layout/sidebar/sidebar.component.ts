import {
  Component,
  ViewChildren,
  ViewChild,
  QueryList,
  ElementRef,
  AfterViewInit,
} from '@angular/core';

import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent implements AfterViewInit {
  /* ===== Sidebar Smooth Active Indicator Animation ===== */
  constructor(private router: Router) {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        setTimeout(() => {
          this.moveIndicator();
        }, 0);
      }
    });
  }

  isNotificationsOpen = false;
  activeNotificationFilter: 'all' | 'unread' = 'all';

  notifications = [
    {
      id: 1,
      title: 'Mahmoud logged 22 bags of Portland cement',
      description: 'Green Valley · Masonry, level +3.00',
      time: '5 h ago',
      icon: '/assets/sidebar/notification-block.svg',
      isRead: false,
    },
    {
      id: 2,
      title: 'Sara received 800 pcs of Red clay bricks',
      description: 'Green Valley · Delivery note scanned',
      time: 'Yesterday',
      icon: '/assets/sidebar/tracker-workspace.svg',
      isRead: false,
    },
    {
      id: 3,
      title: 'AI analysis finished',
      description: 'Villa Rushdy needs 3 answers before takeoff',
      time: 'Yesterday',
      icon: '/assets/sidebar/notification-sparkle.svg',
      isRead: false,
    },
    {
      id: 4,
      title: 'Price uploated',
      description: 'Alexandria market index · 14 materials changed',
      time: '2 days ago',
      icon: '/assets/sidebar/notification-price.svg',
      isRead: true,
    },
  ];

  toggleNotifications() {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    this.isAccountMenuOpen = false;
  }

  get unreadCount(): number {
    return this.notifications.filter((notification) => !notification.isRead).length;
  }

  get filteredNotifications() {
    if (this.activeNotificationFilter === 'unread') {
      return this.notifications.filter((notification) => !notification.isRead);
    }

    return this.notifications;
  }

  isAccountMenuOpen = false;

  get isTrackerWorkspace(): boolean {
    return this.router.isActive('/tracker', {
      paths: 'subset',
      queryParams: 'ignored',
      matrixParams: 'ignored',
      fragment: 'ignored',
    });
  }

  toggleAccountMenu() {
    this.isAccountMenuOpen = !this.isAccountMenuOpen;
    this.isNotificationsOpen = false;
  }

  markAllAsRead() {
    this.notifications.forEach((notification) => {
      notification.isRead = true;
    });
  }

  clearNotifications() {
    this.notifications = [];
    this.activeNotificationFilter = 'all';
  }

  /* ===== Sidebar Smooth Active Indicator Animation ===== */
  @ViewChildren('navLink')
  navLinks!: QueryList<ElementRef<HTMLAnchorElement>>;

  @ViewChild('activeIndicator')
  activeIndicator!: ElementRef<HTMLDivElement>;

  ngAfterViewInit() {
    setTimeout(() => {
      this.moveIndicator();
    }, 0);
  }

  moveIndicator() {
    const activeLink = this.navLinks.find((link) =>
      link.nativeElement.classList.contains('active'),
    );

    if (!activeLink) {
      this.activeIndicator.nativeElement.style.opacity = '0';
      return;
    }

    const sidebar = activeLink.nativeElement.closest('.sidebar');

    if (!sidebar) return;

    const linkTop = activeLink.nativeElement.getBoundingClientRect().top;
    const sidebarTop = sidebar.getBoundingClientRect().top;

    const position = linkTop - sidebarTop;

    this.activeIndicator.nativeElement.style.top = `${position}px`;
    this.activeIndicator.nativeElement.style.opacity = '1';
  }
}
