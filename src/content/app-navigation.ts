import {LayoutDashboard,Users,CalendarDays,Camera,Wallet,Package,Settings,Building2,ChartNoAxesCombined} from "lucide-react";
import type {Locale} from "./public-site";
import {privateCopy,tr} from "./private-app";

// Shared by the authenticated shell and its public, synthetic-data preview.
export function academyNavigation(locale:Locale){
 const t=privateCopy[locale];
 return {
  items:{
   overview:{icon:LayoutDashboard,label:t.overview},
   students:{icon:Users,label:t.students},
   classes:{icon:CalendarDays,label:tr(locale,"Clases y asistencias","Classes and attendance","Aulas e presenças")},
   photos:{icon:Camera,label:tr(locale,'Fotos de clase','Class photos','Fotografias de aula')},
   payments:{icon:Wallet,label:tr(locale,"Cuotas y cobros","Fees and payments","Quotas e pagamentos")},
   inventory:{icon:Package,label:tr(locale,"Material y ventas","Equipment and sales","Material e vendas")},
   reports:{icon:ChartNoAxesCombined,label:t.reports},
   team:{icon:Building2,label:t.team},
   settings:{icon:Settings,label:t.settings},
  },
  groups:[
   {label:tr(locale,"Día a día","Day to day","Dia a dia"),keys:["students","classes","photos"]},
   {label:tr(locale,"Administración","Administration","Administração"),keys:["payments","inventory","reports"]},
   {label:tr(locale,"Equipo","Team","Equipa"),keys:["team","settings"]},
  ] as const,
 };
}
