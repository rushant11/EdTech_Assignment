const { withGradleProperties, withProjectBuildGradle } = require("expo/config-plugins");

const JVM_ARGS =
  "-Xmx4096m -XX:MaxMetaspaceSize=1536m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8";

const BEGIN = "// @generated begin expo-release-build-fix";
const END = "// @generated end expo-release-build-fix";

const PICK_FIRST_WORKLETS = "android.packagingOptions.pickFirsts";
const PICK_FIRST_WORKLETS_VALUE = "**/libworklets.so";

/**
 * - Raises Gradle heap + metaspace (fixes "Metaspace" OOM during :lintVitalAnalyzeRelease).
 * - pickFirst duplicate libworklets.so (react-native-reanimated + react-native-worklets both ship it).
 * - Disables release lint on Android library subprojects (RN deps), which avoids huge lint
 *   worker memory use; app module lint can still run depending on AGP defaults.
 */
function withAndroidReleaseBuildFix(config) {
  config = withGradleProperties(config, (c) => {
    const items = c.modResults;
    const jvmKey = "org.gradle.jvmargs";
    const jvmNext = { type: "property", key: jvmKey, value: JVM_ARGS };
    const jvmIdx = items.findIndex((e) => e.type === "property" && e.key === jvmKey);
    if (jvmIdx >= 0) {
      items[jvmIdx] = jvmNext;
    } else {
      items.push(jvmNext);
    }

    const pickIdx = items.findIndex((e) => e.type === "property" && e.key === PICK_FIRST_WORKLETS);
    if (pickIdx >= 0) {
      const cur = String(items[pickIdx].value ?? "");
      if (!cur.includes("libworklets.so")) {
        items[pickIdx] = {
          type: "property",
          key: PICK_FIRST_WORKLETS,
          value: cur.trim() ? `${cur.trim()},${PICK_FIRST_WORKLETS_VALUE}` : PICK_FIRST_WORKLETS_VALUE
        };
      }
    } else {
      items.push({
        type: "property",
        key: PICK_FIRST_WORKLETS,
        value: PICK_FIRST_WORKLETS_VALUE
      });
    }
    return c;
  });

  config = withProjectBuildGradle(config, (c) => {
    if (c.modResults.language !== "groovy") {
      return c;
    }
    let { contents } = c.modResults;
    if (contents.includes(BEGIN)) {
      return c;
    }
    contents += `

${BEGIN}
gradle.projectsEvaluated {
    rootProject.subprojects.each { subproject ->
        if (subproject.plugins.hasPlugin("com.android.library")) {
            subproject.android {
                lint {
                    checkReleaseBuilds false
                    abortOnError false
                }
            }
        }
    }
}
${END}
`;
    c.modResults.contents = contents;
    return c;
  });

  return config;
}

module.exports = withAndroidReleaseBuildFix;
