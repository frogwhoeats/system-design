import './globals.css'

export const metadata : Metadata = {
	title: "system-design | one for all",
	description: "open-source system-design learning platform"
}
export default function RootLayout({children} : {children : React.ReactNode}) {
	return(
		<html lang="en">
			<body>
				{children}
			</body>
		</html>
	)
}
