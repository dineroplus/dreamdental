import type { StudioIconName } from './StudioIcon'

export type AdminMenuItem = {
  href: string
  label: string
  hint: string
  icon: StudioIconName
  badge?: boolean
}

export type AdminMenuGroup = {
  label: string
  items: AdminMenuItem[]
}

/** Every constructor screen. The sidebar and the admin home both read this list. */
export const ADMIN_MENU: AdminMenuGroup[] = [
  {
    label: 'პაციენტები',
    items: [
      {
        href: '/admin/bookings',
        label: 'ჯავშნები',
        hint: 'ახალი ჩაწერები, ზარი და WhatsApp',
        icon: 'calendar',
        badge: true,
      },
    ],
  },
  {
    label: 'საიტის კონსტრუქტორი',
    items: [
      {
        href: '/admin/singletons/home',
        label: 'მთავარი გვერდი',
        hint: 'სათაური, ღილაკები და სექციების რიგი',
        icon: 'home',
      },
      {
        href: '/admin/singletons/navigation',
        label: 'მენიუ',
        hint: 'ზედა მენიუ და ფუტერის ბმულები',
        icon: 'menu',
      },
      {
        href: '/admin/pages',
        label: 'გვერდები',
        hint: 'ცალკე გვერდები და მათი ბლოკები',
        icon: 'file',
      },
      {
        href: '/admin/posts',
        label: 'ბლოგი',
        hint: 'სტატიები ყველა ენაზე',
        icon: 'pen',
      },
      {
        href: '/admin/singletons/theme',
        label: 'ფერები',
        hint: 'ფერები, კუთხეები და ანიმაცია',
        icon: 'palette',
      },
    ],
  },
  {
    label: 'კლინიკა',
    items: [
      {
        href: '/admin/singletons/settings',
        label: 'კლინიკის მონაცემები',
        hint: 'ტელეფონი, მისამართი, ლოგო, ჯავშნის ელფოსტა',
        icon: 'settings',
      },
    ],
  },
  {
    label: 'კონტენტი',
    items: [
      { href: '/admin/doctors', label: 'ექიმები', hint: 'ფოტო, ბიოგრაფია და ენები', icon: 'user' },
      { href: '/admin/services', label: 'სერვისები', hint: 'ტექსტი, ფასი და კითხვები', icon: 'list' },
      { href: '/admin/gallery', label: 'გალერეა', hint: 'ფოტოები და კატეგორიები', icon: 'image' },
      { href: '/admin/testimonials', label: 'შეფასებები', hint: 'პაციენტების გამოხმაურებები', icon: 'star' },
      { href: '/admin/cases', label: 'მდე / შემდეგ', hint: 'შედეგების ფოტოები', icon: 'compare' },
    ],
  },
]
