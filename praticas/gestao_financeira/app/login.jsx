import { AuthContext } from "@/contexts/GlobalState"
import { router, Redirect } from "expo-router"
import { useContext, useState } from "react"
import {
  KeyboardAvoidingView,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { colors } from "../constants/colors"
import { globalStyles } from "../styles/globalStyles"
import logo from "../assets/images/icon.png"

export default function Login() {
  const { isAuthenticated, isAuthLoading, login } = useContext(AuthContext)
  const [user, setUser] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  if (isAuthLoading) {
    return null
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />
  }

  const handleLogin = async () => {
    const hasAccess = await login(user, password)

    if (!hasAccess) {
      setError("Usuário ou senha inválidos.")
      return
    }

    setError("")
    router.replace("/(tabs)")
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <View style={styles.form}>
        <Image source={logo} style={styles.logo} />
        <Text style={styles.title}>Gestão Financeira</Text>

        <View>
          <Text style={globalStyles.inputLabel}>Usuário</Text>
          <TextInput
            autoCapitalize="none"
            value={user}
            onChangeText={setUser}
            style={globalStyles.input}
          />
        </View>

        <View>
          <Text style={globalStyles.inputLabel}>Senha</Text>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={globalStyles.input}
          />
        </View>

        {error ? <Text style={globalStyles.negativeText}>{error}</Text> : null}

        <Pressable style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Entrar</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
  },
  buttonText: {
    color: colors.primaryContrast,
    fontSize: 18,
    fontWeight: "600",
  },
  form: {
    alignItems: "stretch",
    gap: 16,
    width: "100%",
  },
  logo: {
    alignSelf: "center",
    height: 96,
    width: 96,
  },
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    color: colors.primaryText,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
})
