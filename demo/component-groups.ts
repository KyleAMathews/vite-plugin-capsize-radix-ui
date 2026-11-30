import {
  Input,
  Slot,
  TableRoot,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  ColumnHeader,
  RowHeader,
  TabRoot,
  TabList,
  TabTrigger,
  TabContent,
} from "./components"
export const TextField = { Root: Input, Slot }
export const Table = {
  Root: TableRoot,
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Cell: TableCell,
  ColumnHeaderCell: ColumnHeader,
  RowHeaderCell: RowHeader,
}
export const Tabs = {
  Root: TabRoot,
  List: TabList,
  Trigger: TabTrigger,
  Content: TabContent,
}
